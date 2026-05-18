import { GoogleGenAI } from '@google/genai'
import { searchChunks, ChunkResult } from '@/lib/search'

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! })

function parseTitleFromChunk(chunkText: string): string {
  const match = chunkText.match(/^\[(.+?)\]/)
  return match ? match[1] : '문서'
}

function buildPrompt(question: string, chunks: ChunkResult[]): string {
  const context = chunks
    .map((c, i) => `[출처 ${i + 1}] ${c.chunk_text}`)
    .join('\n\n---\n\n')

  return `당신은 사내 위키 AI 어시스턴트입니다. 아래 제공된 문서 내용만을 근거로 질문에 답하세요.
문서에서 근거를 찾을 수 없는 경우 "제공된 문서에서 확인할 수 없습니다."라고만 답하세요.
추측하거나 외부 지식을 사용하지 마세요.

[참고 문서]
${context}

[질문]
${question}

[답변]`
}

export async function POST(request: Request) {
  const { question } = await request.json() as { question: string }

  if (!question?.trim()) {
    return new Response('질문을 입력해주세요.', { status: 400 })
  }

  const chunks = await searchChunks(question, 10)

  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      try {
        if (chunks.length === 0) {
          controller.enqueue(encoder.encode('제공된 문서에서 확인할 수 없습니다.'))
        } else {
          const prompt = buildPrompt(question, chunks)
          const result = await ai.models.generateContentStream({
            model: 'gemini-2.5-flash',
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
          })

          for await (const chunk of result) {
            const text = chunk.text
            if (text) {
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
