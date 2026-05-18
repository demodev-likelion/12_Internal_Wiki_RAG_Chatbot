import { createClient } from '@/lib/supabase/server'
import { generateEmbedding } from '@/lib/embeddings'

export interface ChunkResult {
  id: string
  document_id: string
  chunk_index: number
  chunk_text: string
  similarity: number
}

export async function searchChunks(query: string, limit = 5): Promise<ChunkResult[]> {
  const supabase = await createClient()
  const embedding = await generateEmbedding(query)

  const { data, error } = await supabase.rpc('match_document_chunks', {
    query_embedding: embedding,
    match_threshold: 0.25,
    match_count: limit,
  })

  if (error) throw error
  return data ?? []
}
