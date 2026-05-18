import { createClient } from '@/lib/supabase/server'
import { generateEmbedding } from '@/lib/embeddings'

const MAX_CHUNK_CHARS = 800
const MIN_CHUNK_CHARS = 50

function splitIntoChunks(title: string, content: string): string[] {
  const paragraphs = content.split(/\n\n+/).map((p) => p.trim()).filter(Boolean)

  // 단락 배열을 순회하며 청크를 구성 (overlap 포함)
  // paragraphGroups[i] = 해당 청크에 포함된 단락 인덱스 목록
  const groups: number[][] = []
  let currentGroup: number[] = []

  for (let i = 0; i < paragraphs.length; i++) {
    const para = paragraphs[i]
    const currentLen = currentGroup.reduce((sum, idx) => sum + paragraphs[idx].length + 2, 0)

    if (currentLen + para.length > MAX_CHUNK_CHARS && currentGroup.length > 0) {
      groups.push(currentGroup)
      // overlap: 직전 청크의 마지막 단락 1개를 다음 청크 시작에 포함
      const overlapIdx = currentGroup[currentGroup.length - 1]
      currentGroup = [overlapIdx, i]
    } else {
      currentGroup.push(i)
    }
  }
  if (currentGroup.length > 0) groups.push(currentGroup)

  // 단락 인덱스 목록 → 텍스트로 변환
  const rawChunks = groups.map((group) =>
    group.map((idx) => paragraphs[idx]).join('\n\n').trim()
  )

  // 너무 짧은 청크는 이전 청크에 병합
  const merged: string[] = []
  for (const chunk of rawChunks) {
    if (chunk.length < MIN_CHUNK_CHARS && merged.length > 0) {
      merged[merged.length - 1] += '\n\n' + chunk
    } else {
      merged.push(chunk)
    }
  }

  // 제목을 prefix로 붙여 검색 품질 향상
  return merged.map((chunk) => `[${title}]\n${chunk}`)
}

export async function upsertDocumentChunks(
  documentId: string,
  title: string,
  content: string
): Promise<void> {
  const supabase = await createClient()
  const chunks = splitIntoChunks(title, content)

  // 기존 청크 삭제 후 새로 삽입
  const { error: deleteError } = await supabase
    .from('document_chunks')
    .delete()
    .eq('document_id', documentId)
  if (deleteError) throw deleteError

  const rows = await Promise.all(
    chunks.map(async (chunk_text, chunk_index) => ({
      document_id: documentId,
      chunk_index,
      chunk_text,
      embedding: await generateEmbedding(chunk_text),
    }))
  )

  const { error: insertError } = await supabase
    .from('document_chunks')
    .insert(rows)
  if (insertError) throw insertError
}
