import { GoogleGenAI } from '@google/genai'
import { createClient } from '@/lib/supabase/server'
import { searchChunks, ChunkResult } from '@/lib/search'

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! })

function parseTitleFromChunk(chunkText: string): string {
  const match = chunkText.match(/^\[(.+?)\]/)
  return match ? match[1] : '문서'
}

// 같은 document_id가 여러 청크로 나뉜 경우 유사도 높은 것만 남김
function deduplicateChunks(chunks: ChunkResult[]): ChunkResult[] {
  const seen = new Map<string, ChunkResult>()
  for (const chunk of chunks) {
    const existing = seen.get(chunk.document_id)
    if (!existing || chunk.similarity > existing.similarity) {
      seen.set(chunk.document_id, chunk)
    }
  }
  return Array.from(seen.values())
}

function buildPrompt(question: string, chunks: ChunkResult[]): string {
  const context = chunks
    .map((c, i) => `[출처 ${i + 1}] ${c.chunk_text}`)
    .join('\n\n---\n\n')

  return `당신은 사내 위키 AI 어시스턴트입니다. 아래 제공된 문서 내용만을 근거로 질문에 답하세요.
문서에서 근거를 찾을 수 없는 경우 "제공된 문서에서 확인할 수 없습니다."라고만 답하세요.
추측하거나 외부 지식을 사용하지 마세요.
답변 시 근거로 사용한 출처를 해당 문장 바로 뒤에 [숫자] 형식으로 표시하세요. 예: "연차는 15일입니다.[1]"

[참고 문서]
${context}

[질문]
${question}

[답변]`
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const { sessionId } = await params
  const { question, session_key } = await request.json() as {
    question: string
    session_key: string
  }

  if (!question?.trim()) {
    return new Response('질문을 입력해주세요.', { status: 400 })
  }

  const supabase = await createClient()

  const { data: session } = await supabase
    .from('chat_sessions')
    .select('id')
    .eq('id', sessionId)
    .eq('session_key', session_key)
    .single()

  if (!session) {
    return new Response('세션을 찾을 수 없습니다.', { status: 404 })
  }

  await supabase.from('chat_messages').insert({
    session_id: sessionId,
    role: 'user',
    content: question,
  })

  const rawChunks = await searchChunks(question, 5)
  const chunks = deduplicateChunks(rawChunks)

  const encoder = new TextEncoder()
  let assistantContent = ''

  const stream = new ReadableStream({
    async start(controller) {
      try {
        if (chunks.length === 0) {
          const fallback = '제공된 문서에서 확인할 수 없습니다.'
          assistantContent = fallback
          controller.enqueue(encoder.encode(fallback))
        } else {
          const prompt = buildPrompt(question, chunks)
          const result = await ai.models.generateContentStream({
            model: 'gemini-2.5-flash',
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
          })

          for await (const chunk of result) {
            const text = chunk.text
            if (text) {
              assistantContent += text
              controller.enqueue(encoder.encode(text))
            }
          }
        }

        const sources = chunks.map((c) => ({
          document_id: c.document_id,
          title: parseTitleFromChunk(c.chunk_text),
          chunk_text: c.chunk_text.slice(0, 200),
          similarity: Math.round(c.similarity * 100),
        }))

        controller.enqueue(encoder.encode(`\n__SOURCES__\n${JSON.stringify(sources)}`))

        await supabase.from('chat_messages').insert({
          session_id: sessionId,
          role: 'assistant',
          content: assistantContent,
          sources: sources.length > 0 ? sources : null,
        })

        await supabase
          .from('chat_sessions')
          .update({
            preview: question.slice(0, 80),
            updated_at: new Date().toISOString(),
          })
          .eq('id', sessionId)
      } catch (err) {
        console.error('Chat API error:', err)
        controller.enqueue(encoder.encode('오류가 발생했습니다. 잠시 후 다시 시도해주세요.'))
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
