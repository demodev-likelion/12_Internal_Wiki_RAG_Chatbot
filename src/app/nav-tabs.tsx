'use client'

import { usePathname } from 'next/navigation'

const tabs = [
  { label: '문서 목록', href: '/' },
  { label: '챗봇', href: '/chat' },
]

export default function NavTabs() {
  const pathname = usePathname()

  return (
    <nav className="flex gap-1">
      {tabs.map((tab) => {
        const active = tab.href === '/'
          ? pathname === '/'
          : pathname.startsWith(tab.href)
        return (
          <a
            key={tab.href}
            href={tab.href}
            className={`text-sm px-3 py-1 rounded-md transition-colors ${
              active
                ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-medium'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            {tab.label}
          </a>
        )
      })}
    </nav>
  )
}
