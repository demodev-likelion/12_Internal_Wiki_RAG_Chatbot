'use server'

import { createDocument, updateDocument, deleteDocument } from '@/lib/documents'
import { upsertDocumentChunks } from '@/lib/chunks'
import { redirect } from 'next/navigation'

export async function createDocumentAction(formData: FormData) {
  const title = formData.get('title') as string
  const content = formData.get('content') as string
  const tagsRaw = formData.get('tags') as string
  const tags = tagsRaw ? tagsRaw.split(',').map((t) => t.trim()).filter(Boolean) : []

  const doc = await createDocument({ title, content, tags })
  await upsertDocumentChunks(doc.id, doc.title, doc.content)
  redirect(`/documents/${doc.id}`)
}

export async function updateDocumentAction(id: string, formData: FormData) {
  const title = formData.get('title') as string
  const content = formData.get('content') as string
  const tagsRaw = formData.get('tags') as string
  const tags = tagsRaw ? tagsRaw.split(',').map((t) => t.trim()).filter(Boolean) : []

  await updateDocument(id, { title, content, tags })
  await upsertDocumentChunks(id, title, content)
  redirect(`/documents/${id}`)
}

export async function deleteDocumentAction(id: string) {
  await deleteDocument(id)
  redirect('/')
}
