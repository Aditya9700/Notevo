'use client'

import { useState, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Search, Plus, Pin, Grid3X3, List, MoreHorizontal } from 'lucide-react'
import { useNotes } from '@/hooks/useNotes'
import { cn, timeAgo, excerpt } from '@/lib/utils'
import type { Note } from '@/types'

export default function NoteListPanel() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const folderId = searchParams.get('folder')
  const tag = searchParams.get('tag')
  const activeNoteId = searchParams.get('note')

  const [search, setSearch] = useState('')
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list')

  const { notes, loading, createNote } = useNotes(folderId, tag)

  const filtered = notes.filter(n =>
    !search || n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.content_text?.toLowerCase().includes(search.toLowerCase())
  )

  const pinned = filtered.filter(n => n.is_pinned)
  const unpinned = filtered.filter(n => !n.is_pinned)

  async function handleCreate() {
    const note = await createNote({ folder_id: folderId || undefined })
    if (note) router.push(`/notes?note=${note.id}${folderId ? `&folder=${folderId}` : ''}`)
  }

  function openNote(id: string) {
    const params = new URLSearchParams(searchParams.toString())
    params.set('note', id)
    router.push(`/notes?${params.toString()}`)
  }

  return (
    <div className="flex flex-col w-[300px] h-full border-r bg-card shrink-0">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-sm">
            {tag ? `#${tag}` : folderId ? 'Folder' : 'All Notes'}
            <span className="ml-2 text-xs text-muted-foreground font-normal">
              {filtered.length}
            </span>
          </h2>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setViewMode(viewMode === 'list' ? 'grid' : 'list')}
              className="p-1.5 rounded hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
            >
              {viewMode === 'list' ? <Grid3X3 className="w-3.5 h-3.5" /> : <List className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={handleCreate}
              className="p-1.5 rounded hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search notes…"
            className="w-full h-8 pl-8 pr-3 bg-secondary rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      {/* List */}
      <div className={cn(
        'flex-1 overflow-y-auto scrollbar-thin py-2',
        viewMode === 'grid' && 'px-2 grid grid-cols-2 gap-1.5 content-start'
      )}>
        {loading && (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground">Loading…</div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="px-4 py-8 text-center">
            <p className="text-sm text-muted-foreground mb-3">No notes yet</p>
            <button
              onClick={handleCreate}
              className="text-sm text-primary hover:underline"
            >
              Create your first note
            </button>
          </div>
        )}

        {/* Pinned section */}
        {pinned.length > 0 && (
          <>
            <p className="px-4 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Pinned
            </p>
            {pinned.map(note => (
              <NoteCard
                key={note.id}
                note={note}
                active={note.id === activeNoteId}
                viewMode={viewMode}
                onClick={() => openNote(note.id)}
              />
            ))}
            {unpinned.length > 0 && (
              <p className="px-4 pt-3 pb-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Notes
              </p>
            )}
          </>
        )}

        {unpinned.map(note => (
          <NoteCard
            key={note.id}
            note={note}
            active={note.id === activeNoteId}
            viewMode={viewMode}
            onClick={() => openNote(note.id)}
          />
        ))}
      </div>
    </div>
  )
}

function NoteCard({
  note, active, viewMode, onClick
}: {
  note: Note
  active: boolean
  viewMode: 'list' | 'grid'
  onClick: () => void
}) {
  if (viewMode === 'grid') {
    return (
      <button
        onClick={onClick}
        className={cn(
          'w-full text-left p-3 rounded-lg border transition-colors',
          active
            ? 'bg-accent border-primary/30'
            : 'bg-card hover:bg-secondary border-transparent hover:border-border'
        )}
      >
        {note.is_pinned && <Pin className="w-3 h-3 text-primary mb-1.5" />}
        <p className="text-sm font-medium line-clamp-2 mb-1">{note.title}</p>
        <p className="text-xs text-muted-foreground line-clamp-3">
          {excerpt(note.content_text)}
        </p>
        <p className="text-xs text-muted-foreground/60 mt-2">{timeAgo(note.updated_at)}</p>
      </button>
    )
  }

  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full text-left px-4 py-3 transition-colors border-b border-border/40',
        active ? 'bg-accent' : 'hover:bg-secondary'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          {note.is_pinned && <Pin className="w-3 h-3 text-primary shrink-0" />}
          <p className="text-sm font-medium truncate">{note.title}</p>
        </div>
        <span className="text-xs text-muted-foreground/60 shrink-0">
          {timeAgo(note.updated_at)}
        </span>
      </div>
      {note.content_text && (
        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
          {excerpt(note.content_text, 80)}
        </p>
      )}
      {note.tags.length > 0 && (
        <div className="flex gap-1 mt-1.5 flex-wrap">
          {note.tags.slice(0, 3).map(tag => (
            <span key={tag}
              className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">
              #{tag}
            </span>
          ))}
        </div>
      )}
    </button>
  )
}
