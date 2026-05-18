'use client'

import { useState, useRef, useEffect } from 'react'

export interface Session {
  id: string
  name: string | null
  preview: string | null
  created_at: string
  updated_at: string
}

interface SessionListProps {
  sessions: Session[]
  onSelectSession: (id: string) => void
  onNewSession: () => void
  onDeleteSession: (id: string) => void
  onRenameSession: (id: string, name: string) => void
}

function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMin = Math.floor(diffMs / 60000)
  if (diffMin < 1) return '방금 전'
  if (diffMin < 60) return `${diffMin}분 전`
  const diffH = Math.floor(diffMin / 60)
  if (diffH < 24) return `${diffH}시간 전`
  const diffD = Math.floor(diffH / 24)
  if (diffD < 7) return `${diffD}일 전`
  return date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })
}

function SessionRow({
  session,
  onSelect,
  onDelete,
  onRename,
}: {
  session: Session
  onSelect: () => void
  onDelete: () => void
  onRename: (name: string) => void
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(session.name ?? session.preview ?? '새 대화')
  const inputRef = useRef<HTMLInputElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const displayName = session.name ?? session.preview ?? '새 대화'

  useEffect(() => {
    if (isEditing) inputRef.current?.select()
  }, [isEditing])

  // 메뉴 외부 클릭 시 닫기
  useEffect(() => {
    if (!menuOpen) return
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [menuOpen])

  function handleRenameCommit() {
    const trimmed = editValue.trim()
    if (trimmed && trimmed !== displayName) onRename(trimmed)
    setIsEditing(false)
  }

  function handleRenameKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') handleRenameCommit()
    if (e.key === 'Escape') setIsEditing(false)
  }

  return (
    <div className="relative flex items-center group hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors">
      {isEditing ? (
        <div className="flex-1 px-4 py-3">
          <input
            ref={inputRef}
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleRenameCommit}
            onKeyDown={handleRenameKeyDown}
            className="w-full text-sm bg-white dark:bg-gray-900 border border-blue-400 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      ) : (
        <button
          onClick={onSelect}
          className="flex-1 text-left px-4 py-3.5 min-w-0"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm text-gray-800 dark:text-gray-200 line-clamp-2 flex-1 leading-snug">
              {displayName}
            </p>
            <span className="text-[11px] text-gray-400 dark:text-gray-500 shrink-0 mt-0.5">
              {formatRelativeTime(session.updated_at)}
            </span>
          </div>
        </button>
      )}

      {/* 더보기 버튼 */}
      {!isEditing && (
        <div className="relative shrink-0 pr-2" ref={menuRef}>
          <button
            onClick={(e) => { e.stopPropagation(); setMenuOpen((v) => !v) }}
            className="p-1.5 rounded-md opacity-0 group-hover:opacity-100 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all text-gray-500 dark:text-gray-400"
            aria-label="더보기"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/>
            </svg>
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-8 z-10 w-32 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 text-sm">
              <button
                onClick={(e) => { e.stopPropagation(); setMenuOpen(false); setIsEditing(true) }}
                className="w-full text-left px-3 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
              >
                제목 편집
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setMenuOpen(false)
                  if (confirm('이 대화를 삭제하시겠습니까?')) onDelete()
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 text-red-500"
              >
                삭제
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export function SessionList({
  sessions,
  onSelectSession,
  onNewSession,
  onDeleteSession,
  onRenameSession,
}: SessionListProps) {
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {sessions.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-3">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-blue-600 dark:text-blue-400">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">아직 대화가 없어요</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">새 대화를 시작해보세요</p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
          {sessions.map((s) => (
            <SessionRow
              key={s.id}
              session={s}
              onSelect={() => onSelectSession(s.id)}
              onDelete={() => onDeleteSession(s.id)}
              onRename={(name) => onRenameSession(s.id, name)}
            />
          ))}
        </div>
      )}
      <div className="p-3 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={onNewSession}
          className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
        >
          + 새 대화 시작
        </button>
      </div>
    </div>
  )
}
