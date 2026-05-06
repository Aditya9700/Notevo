'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  Pin, PinOff, Archive, Trash2, MoreHorizontal, Share2,
  Clock,
} from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { timeAgo } from '@/lib/utils'
import ShareModal from '@/components/notes/ShareModal'
import type { Note } from '@/types'

interface Props {
  note: Note
  onUpdate: (fields: Partial<Note>) => void
  isSyncing?: boolean
  collaborators?: { userId: string; userName: string }[]
}

export default function NoteToolbar({ note, onUpdate, isSyncing, collaborators = [] }: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [menuOpen, setMenuOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const supabase = createClient()

  async function handleDelete() {
    await supabase.from('notes').delete().eq('id', note.id)
    const params = new URLSearchParams(searchParams.toString())
    params.delete('note')
    router.push(`/notes?${params.toString()}`)
  }

  async function handleArchive() {
    await supabase.from('notes').update({ is_archived: true }).eq('id', note.id)
    const params = new URLSearchParams(searchParams.toString())
    params.delete('note')
    router.push(`/notes?${params.toString()}`)
  }

  return (
    <>
      <div className="flex items-center justify-between px-8 h-12 border-b shrink-0 bg-card">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {timeAgo(note.updated_at)}
          </span>
          {note.folder && (
            <span
              className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs"
              style={{ background: note.folder.color + '22', color: note.folder.color }}
            >
              {note.folder.name}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          {/* Collaborator avatars */}
          {collaborators.map(c => (
            <div
              key={c.userId}
              className="w-6 h-6 rounded-full bg-primary/20 text-primary
                         flex items-center justify-center text-xs font-bold"
              title={c.userName}
            >
              {c.userName[0]?.toUpperCase()}
            </div>
          ))}

          {/* Pin */}
          <button
            onClick={() => onUpdate({ is_pinned: !note.is_pinned })}
            className="p-1.5 rounded hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
            title={note.is_pinned ? 'Unpin' : 'Pin'}
          >
            {note.is_pinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
          </button>

          {/* Share */}
          <button
            onClick={() => setShareOpen(true)}
            className="p-1.5 rounded hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
            title="Share"
          >
            <Share2 className="w-4 h-4" />
          </button>

          {/* More menu */}
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-1.5 rounded hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 top-8 z-20 bg-popover border rounded-lg shadow-lg
                                py-1 w-44 text-sm">
                  <button
                    onClick={() => { handleArchive(); setMenuOpen(false) }}
                    className="flex items-center gap-2 w-full px-3 py-2
                               hover:bg-secondary text-muted-foreground hover:text-foreground"
                  >
                    <Archive className="w-3.5 h-3.5" /> Archive
                  </button>
                  <div className="border-t my-1" />
                  <button
                    onClick={() => { handleDelete(); setMenuOpen(false) }}
                    className="flex items-center gap-2 w-full px-3 py-2
                               hover:bg-destructive/10 text-destructive"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete permanently
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <ShareModal open={shareOpen} noteId={note.id} onClose={() => setShareOpen(false)} />
    </>
  )
}
