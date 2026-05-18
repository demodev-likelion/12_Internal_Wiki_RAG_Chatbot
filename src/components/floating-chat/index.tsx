'use client'

import { useState, useEffect, useCallback } from 'react'
import { ChatButton } from './chat-button'
import { SessionList, Session } from './session-list'
import { MessageList, Message, Source } from './message-list'
import { MessageInput } from './message-input'


const SESSION_KEY_STORAGE = 'wiki_session_key'

function getOrCreateSessionKey(): string {
  let key = localStorage.getItem(SESSION_KEY_STORAGE)
  if (!key) {
    key = crypto.randomUUID()
    localStorage.setItem(SESSION_KEY_STORAGE, key)
  }
  return key
}

export default function FloatingChat() {
  const [isOpen, setIsOpen] = useState(false)
  const [view, setView] = useState<'home' | 'chat'>('home')
  const [sessionKey, setSessionKey] = useState<string | null>(null)
  const [sessions, setSessions] = useState<Session[]>([])
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [isLoadingMessages, setIsLoadingMessages] = useState(false)

  // localStorage는 클라이언트에서만 접근
  useEffect(() => {
    setSessionKey(getOrCreateSessionKey())
  }, [])

  const loadSessions = useCallback(async (key: string) => {
    const res = await fetch(`/api/chat/sessions?session_key=${key}`)
    if (res.ok) setSessions(await res.json())
  }, [])

  useEffect(() => {
    if (sessionKey && isOpen) loadSessions(sessionKey)
  }, [sessionKey, isOpen, loadSessions])

  async function handleDeleteSession(id: string) {
    if (!sessionKey) return
    await fetch(`/api/chat/sessions/${id}?session_key=${sessionKey}`, { method: 'DELETE' })
    setSessions((prev) => prev.filter((s) => s.id !== id))
    if (sessionId === id) {
      setSessionId(null)
      setMessages([])
      setView('home')
    }
  }

  async function handleRenameSession(id: string, name: string) {
    if (!sessionKey) return
    const res = await fetch(`/api/chat/sessions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, session_key: sessionKey }),
    })
    if (res.ok) {
      setSessions((prev) =>
        prev.map((s) => (s.id === id ? { ...s, name } : s))
      )
    }
  }

  async function handleOpen() {
    setIsOpen(true)
    setView('home')
  }

  async function handleNewSession() {
    if (!sessionKey) return
    const res = await fetch('/api/chat/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_key: sessionKey }),
    })
    if (!res.ok) return
    const newSession: Session = await res.json()
    setSessions((prev) => [newSession, ...prev])
    setSessionId(newSession.id)
    setMessages([])
    setView('chat')
  }

  async function handleSelectSession(id: string) {
    setSessionId(id)
    setMessages([])
    setIsLoadingMessages(true)
    setView('chat')
    try {
      const res = await fetch(`/api/chat/sessions/${id}`)
      if (res.ok) {
        const data = await res.json()
        setMessages(
          data.map((m: { id: string; role: 'user' | 'assistant'; content: string; sources?: Source[] }) => ({
            id: m.id,
            role: m.role,
            content: m.content,
            sources: m.sources ?? undefined,
          }))
        )
      }
    } finally {
      setIsLoadingMessages(false)
    }
  }

  async function handleSend() {
    if (!input.trim() || !sessionId || !sessionKey || isStreaming) return

    const question = input.trim()
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', content: question }])
    setIsStreaming(true)

    try {
      const res = await fetch(`/api/chat/sessions/${sessionId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, session_key: sessionKey }),
      })

      if (!res.ok || !res.body) {
        setMessages((prev) => [...prev, { role: 'assistant', content: '오류가 발생했습니다.' }])
        return
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let assistantIdx = -1

      setMessages((prev) => {
        assistantIdx = prev.length
        return [...prev, { role: 'assistant', content: '' }]
      })

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })

        const sourcesSplit = buffer.indexOf('\n__SOURCES__\n')
        if (sourcesSplit !== -1) {
          const textPart = buffer.slice(0, sourcesSplit)
          const sourcesPart = buffer.slice(sourcesSplit + '\n__SOURCES__\n'.length)
          let sources: Source[] = []
          try { sources = JSON.parse(sourcesPart) } catch { /* ignore */ }

          setMessages((prev) => {
            const next = [...prev]
            next[assistantIdx] = { role: 'assistant', content: textPart, sources }
            return next
          })

          // 세션 목록 미리보기 갱신
          setSessions((prev) =>
            prev.map((s) =>
              s.id === sessionId
                ? { ...s, preview: question.slice(0, 80), updated_at: new Date().toISOString() }
                : s
            )
          )
          break
        }

        setMessages((prev) => {
          const next = [...prev]
          next[assistantIdx] = { role: 'assistant', content: buffer }
          return next
        })
      }
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', content: '오류가 발생했습니다.' }])
    } finally {
      setIsStreaming(false)
    }
  }

  return (
    <>
      <ChatButton isOpen={isOpen} onClick={isOpen ? () => setIsOpen(false) : handleOpen} />

      {/* 채팅창 */}
      <div
        className={`fixed bottom-24 right-6 z-50 w-[360px] max-h-[560px] flex flex-col rounded-2xl shadow-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 transition-all duration-300 origin-bottom-right ${
          isOpen
            ? 'opacity-100 scale-100 pointer-events-auto'
            : 'opacity-0 scale-95 pointer-events-none'
        }`}
      >
        {/* 헤더 */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-200 dark:border-gray-700 rounded-t-2xl bg-white dark:bg-gray-900">
          {view === 'chat' && (
            <button
              onClick={() => setView('home')}
              className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors"
              aria-label="뒤로"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6"/>
              </svg>
            </button>
          )}
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">사내 위키 챗봇</p>
            {view === 'chat' && (
              <p className="text-[11px] text-gray-400 dark:text-gray-500">등록된 문서를 바탕으로 답변합니다</p>
            )}
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors"
            aria-label="닫기"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* 본문 */}
        {view === 'home' ? (
          <SessionList
            sessions={sessions}
            onSelectSession={handleSelectSession}
            onNewSession={handleNewSession}
            onDeleteSession={handleDeleteSession}
            onRenameSession={handleRenameSession}
          />
        ) : (
          <div className="flex flex-col flex-1 overflow-hidden">
            <MessageList messages={messages} isStreaming={isStreaming} isLoading={isLoadingMessages} />
            <MessageInput
              value={input}
              onChange={setInput}
              onSend={handleSend}
              disabled={isStreaming}
            />
          </div>
        )}
      </div>
    </>
  )
}
