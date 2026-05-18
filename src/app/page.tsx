import { getDocuments } from '@/lib/documents'

export default async function HomePage() {
  const documents = await getDocuments()

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">문서 목록</h1>

      {documents.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="mb-4">아직 문서가 없습니다.</p>
          <a
            href="/documents/new"
            className="text-sm underline underline-offset-2 hover:text-gray-600"
          >
            첫 번째 문서 작성하기
          </a>
        </div>
      ) : (
        <ul className="divide-y divide-gray-200 dark:divide-gray-800">
          {documents.map((doc) => (
            <li key={doc.id}>
              <a
                href={`/documents/${doc.id}`}
                className="block py-4 hover:bg-gray-100 dark:hover:bg-gray-900 -mx-2 px-2 rounded-md transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{doc.title}</p>
                    {doc.content && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-1">
                        {doc.content}
                      </p>
                    )}
                    {doc.tags.length > 0 && (
                      <div className="flex gap-1.5 mt-1.5 flex-wrap">
                        {doc.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-xs px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <time className="text-xs text-gray-400 whitespace-nowrap pt-0.5">
                    {new Date(doc.updated_at).toLocaleDateString('ko-KR')}
                  </time>
                </div>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
