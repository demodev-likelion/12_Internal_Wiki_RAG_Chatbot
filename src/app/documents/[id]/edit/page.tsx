import { getDocument } from '@/lib/documents'
import { updateDocumentAction } from '@/app/actions'
import { notFound } from 'next/navigation'

export default async function EditDocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  let doc
  try {
    doc = await getDocument(id)
  } catch {
    notFound()
  }

  return (
    <div>
      <div className="mb-6">
        <a
          href={`/documents/${id}`}
          className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
        >
          ← 문서로 돌아가기
        </a>
      </div>
      <h1 className="text-2xl font-bold mb-8">문서 편집</h1>

      <form
        action={async (formData: FormData) => {
          'use server'
          await updateDocumentAction(id, formData)
        }}
        className="space-y-5"
      >
        <div>
          <label className="block text-sm font-medium mb-1.5">제목</label>
          <input
            name="title"
            required
            defaultValue={doc.title}
            className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-400"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">태그</label>
          <input
            name="tags"
            defaultValue={doc.tags.join(', ')}
            placeholder="인사, 휴가, 복지 (쉼표로 구분)"
            className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-400"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">본문</label>
          <textarea
            name="content"
            rows={12}
            defaultValue={doc.content}
            className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-400 resize-y font-mono text-sm"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-medium hover:opacity-80 transition-opacity"
          >
            저장
          </button>
          <a
            href={`/documents/${id}`}
            className="px-4 py-2 rounded-md border border-gray-300 dark:border-gray-700 text-sm hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            취소
          </a>
        </div>
      </form>
    </div>
  )
}
