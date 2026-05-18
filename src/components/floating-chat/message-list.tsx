'use client'

import { useEffect, useRef, Fragment } from 'react'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { Components } from 'react-markdown'

export interface Source {
  document_id: string
  title: string
  chunk_text: string
  similarity: number
}

export interface Message {
  id?: string
  role: 'user' | 'assistant'
  content: string
  sources?: Source[]
}

interface MessageListProps {
  messages: Message[]
  isStreaming: boolean
  isLoading?: boolean
}

// [N] 패턴을 인용 배지로 변환
function renderWithCitations(text: string, sources?: Source[]) {
  if (!sources?.length) return text

  const parts = text.split(/(\[\d+\])/g)
  if (parts.length === 1) return text

  return parts.map((part, i) => {
    const match = part.match(/^\[(\d+)\]$/)
    if (match) {
      const num = parseInt(match[1])
      const source = sources[num - 1]
      if (source) {
        return (
          <Link key={i} href={`/documents/${source.document_id}`} onClick={(e) => e.stopPropagation()}>
            <sup className="inline-flex items-center justify-center min-w-[15px] h-[15px] rounded-full bg-blue-500 dark:bg-blue-600 text-white text-[9px] font-bold mx-0.5 px-0.5 hover:bg-blue-600 dark:hover:bg-blue-500 no-underline leading-none cursor-pointer">
              {num}
            </sup>
          </Link>
        )
      }
    }
    return <Fragment key={i}>{part}</Fragment>
  })
}

// React 자식 노드에서 문자열을 찾아 인용 배지로 치환
function processNode(node: React.ReactNode, sources?: Source[]): React.ReactNode {
  if (typeof node === 'string') {
    return renderWithCitations(node, sources)
  }
  if (Array.isArray(node)) {
    return node.map((child, i) => (
      <Fragment key={i}>{processNode(child, sources)}</Fragment>
    ))
  }
  return node
}

function AssistantMessage({ content, sources }: { content: string; sources?: Source[] }) {
  const components: Components = {
    p: ({ children }) => (
      <p className="mb-2 last:mb-0 leading-relaxed">
        {processNode(children, sources)}
      </p>
    ),
    strong: ({ children }) => (
      <strong className="font-semibold">{processNode(children, sources)}</strong>
    ),
    em: ({ children }) => (
      <em>{processNode(children, sources)}</em>
    ),
    li: ({ children }) => (
      <li className="leading-relaxed">{processNode(children, sources)}</li>
    ),
    h1: ({ children }) => (
      <h1 className="text-sm font-bold mt-3 mb-1 first:mt-0">{children}</h1>
    ),
    h2: ({ children }) => (
      <h2 className="text-sm font-bold mt-2 mb-1 first:mt-0">{children}</h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-sm font-semibold mt-2 mb-0.5 first:mt-0">{children}</h3>
    ),
    ul: ({ children }) => (
      <ul className="list-disc list-outside pl-4 mb-2 space-y-0.5">{children}</ul>
    ),
    ol: ({ children }) => (
      <ol className="list-decimal list-outside pl-4 mb-2 space-y-0.5">{children}</ol>
    ),
    pre: ({ children }) => (
      <pre className="bg-black/10 dark:bg-white/10 rounded p-2 text-xs my-2 overflow-x-auto">{children}</pre>
    ),
    code: ({ children, className }) => {
      if (className) {
        return <code className="font-mono whitespace-pre text-xs">{children}</code>
      }
      return (
        <code className="bg-black/10 dark:bg-white/10 rounded px-1 py-0.5 text-xs font-mono">{children}</code>
      )
    },
    blockquote: ({ children }) => (
      <blockquote className="border-l-2 border-gray-400 dark:border-gray-500 pl-2 my-1 opacity-75">
        {children}
      </blockquote>
    ),
    hr: () => <hr className="border-gray-300 dark:border-gray-600 my-2" />,
    a: ({ href, children }) => (
      <a href={href} className="text-blue-600 dark:text-blue-300 underline" target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ),
    table: ({ children }) => (
      <div className="overflow-x-auto my-2">
        <table className="text-xs border-collapse">{children}</table>
      </div>
    ),
    th: ({ children }) => (
      <th className="border border-gray-400/50 px-2 py-1 bg-black/10 dark:bg-white/10 font-semibold text-left">
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td className="border border-gray-400/50 px-2 py-1">{children}</td>
    ),
  }

  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  )
}

export function MessageList({ messages, isStreaming, isLoading }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isStreaming])

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="flex justify-end">
          <div className="h-8 w-36 rounded-2xl rounded-tr-sm bg-gray-200 dark:bg-gray-700 animate-pulse" />
        </div>
        <div className="flex justify-start">
          <div className="h-16 w-52 rounded-2xl rounded-tl-sm bg-gray-100 dark:bg-gray-800 animate-pulse" />
        </div>
        <div className="flex justify-end">
          <div className="h-8 w-24 rounded-2xl rounded-tr-sm bg-gray-200 dark:bg-gray-700 animate-pulse" />
        </div>
        <div className="flex justify-start">
          <div className="h-24 w-56 rounded-2xl rounded-tl-sm bg-gray-100 dark:bg-gray-800 animate-pulse" />
        </div>
      </div>
    )
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-3">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-blue-600 dark:text-blue-400">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
        </div>
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">무엇이든 물어보세요</p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">사내 문서를 바탕으로 답변드립니다</p>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((msg, i) => (
        <div key={msg.id ?? i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
          <div className="max-w-[85%]">
            <div
              className={`rounded-2xl px-3 py-2 ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white text-sm leading-relaxed rounded-tr-sm'
                  : 'bg-gray-100 dark:bg-gray-800 rounded-tl-sm'
              }`}
            >
              {msg.role === 'user' ? (
                <span className="whitespace-pre-wrap">{msg.content}</span>
              ) : (
                <AssistantMessage content={msg.content} sources={msg.sources} />
              )}
            </div>
            {msg.role === 'assistant' && msg.sources && msg.sources.length > 0 && (
              <div className="mt-1.5 space-y-1">
                {msg.sources.map((src, si) => (
                  <Link
                    key={si}
                    href={`/documents/${src.document_id}`}
                    className="flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    <span className="shrink-0 w-4 h-4 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-[10px] font-bold">
                      {si + 1}
                    </span>
                    <span className="truncate">{src.title}</span>
                    <span className="shrink-0 text-gray-400">({src.similarity}%)</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
      {isStreaming && (
        <div className="flex justify-start">
          <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-tl-sm px-3 py-2">
            <span className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </span>
          </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  )
}
