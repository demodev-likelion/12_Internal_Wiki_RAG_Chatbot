import { getDocument, getDocumentChunks } from '@/lib/documents'
import { DeleteButton } from './delete-button'
import { MarkdownBody } from './markdown-body'
import { notFound } from 'next/navigation'

export default async function DocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  let doc
  try {
    doc = await getDocument(id)
  } catch {
    notFound()
  }
  const chunks = await getDocumentChunks(id)

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <a href="/" className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
          ← 목록으로
        </a>
        <div className="flex gap-2">
          <a
            href={`/documents/${id}/edit`}
            className="text-sm px-3 py-1.5 rounded-md border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            편집
          </a>
          <DeleteButton id={id} />
        </div>
      </div>

      <article>
        <h1 className="text-3xl font-bold mb-3">{doc.title}</h1>

        <div className="flex items-center gap-3 mb-6 text-sm text-gray-500">
          <time>{new Date(doc.updated_at).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })}</time>
          {doc.tags.length > 0 && (
            <div className="flex gap-1.5">
              {doc.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs text-gray-600 dark:text-gray-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <MarkdownBody content={doc.content} />
      </article>

      {chunks.length > 0 && (
        <details className="mt-10 border border-gray-200 dark:border-gray-700 rounded-lg">
          <summary className="px-4 py-3 cursor-pointer text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 select-none list-none flex items-center gap-2">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform details-chevron">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
            검색용 청크 {chunks.length}개
          </summary>
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {chunks.map((chunk) => (
              <div key={chunk.id} className="px-4 py-3">
                <p className="text-xs font-mono text-gray-400 dark:text-gray-500 mb-1.5">#{chunk.chunk_index}</p>
                <pre className="text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap font-mono leading-relaxed">{chunk.chunk_text}</pre>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  )
}
