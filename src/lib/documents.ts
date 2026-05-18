import { createClient } from '@/lib/supabase/server'
import type { Document, DocumentInput } from '@/types/document'

export async function getDocuments(): Promise<Document[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .order('updated_at', { ascending: false })
  if (error) throw error
  return data
}

export async function getDocument(id: string): Promise<Document> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

export async function createDocument(input: DocumentInput): Promise<Document> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('documents')
    .insert(input)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateDocument(id: string, input: Partial<DocumentInput>): Promise<Document> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('documents')
    .update(input)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteDocument(id: string): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase
    .from('documents')
    .delete()
    .eq('id', id)
  if (error) throw error
}

export interface DocumentChunk {
  id: string
  chunk_index: number
  chunk_text: string
}

export async function getDocumentChunks(documentId: string): Promise<DocumentChunk[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('document_chunks')
    .select('id, chunk_index, chunk_text')
    .eq('document_id', documentId)
    .order('chunk_index')
  return data ?? []
}
