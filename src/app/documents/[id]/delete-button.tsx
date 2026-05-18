'use client'

import { deleteDocumentAction } from '@/app/actions'

export function DeleteButton({ id }: { id: string }) {
  return (
    <form
      action={async () => {
        await deleteDocumentAction(id)
      }}
    >
      <button
        type="submit"
        onClick={(e) => {
          if (!confirm('이 문서를 삭제할까요?')) e.preventDefault()
        }}
        className="text-sm px-3 py-1.5 rounded-md border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
      >
        삭제
      </button>
    </form>
  )
}
