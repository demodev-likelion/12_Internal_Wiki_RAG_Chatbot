export interface Document {
  id: string
  title: string
  content: string
  tags: string[]
  created_at: string
  updated_at: string
}

export type DocumentInput = Pick<Document, 'title' | 'content' | 'tags'>

export interface DocumentChunk {
  id: string
  document_id: string
  chunk_index: number
  chunk_text: string
  similarity?: number
}
