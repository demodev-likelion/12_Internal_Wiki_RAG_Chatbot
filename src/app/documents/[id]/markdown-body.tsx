'use client'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export function MarkdownBody({ content }: { content: string }) {
  if (!content) {
    return <span className="text-gray-400 italic">내용 없음</span>
  }

  return (
    <div className="prose dark:prose-invert max-w-none
      prose-headings:font-bold prose-headings:text-gray-900 dark:prose-headings:text-gray-100
      prose-p:text-gray-700 dark:prose-p:text-gray-300
      prose-a:text-blue-600 dark:prose-a:text-blue-400
      prose-code:bg-gray-100 dark:prose-code:bg-gray-800 prose-code:rounded prose-code:px-1
      prose-pre:bg-gray-100 dark:prose-pre:bg-gray-800
      prose-blockquote:border-gray-300 dark:prose-blockquote:border-gray-600
      prose-strong:text-gray-900 dark:prose-strong:text-gray-100
      prose-li:text-gray-700 dark:prose-li:text-gray-300
      prose-table:text-sm
      prose-th:bg-gray-100 dark:prose-th:bg-gray-800
      prose-hr:border-gray-200 dark:prose-hr:border-gray-700"
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {content}
      </ReactMarkdown>
    </div>
  )
}
