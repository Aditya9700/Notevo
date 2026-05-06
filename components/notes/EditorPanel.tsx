'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { PenLine } from 'lucide-react'
import RichEditor from '@/components/editor/RichEditor'
import NoteToolbar from '@/components/notes/NoteToolbar'
import TagInput from '@/components/notes/TagInput'
import type { Note } from '@/types'

export default function EditorPanel() {
  const searchParams = useSearchParams()
  const noteId = searchParams.get('note')
  const [note, setNote] = useState<Note | null>(null)
  const [loading, setLoading] = useState(false)
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout>>()
  const supabase = createClient()

  useEffect(() => {
    if (!noteId) { setNote(null); return }
    setLoading(true)
    supabase
      .from('notes')
      .select('*')
      .eq('id', noteId)
      .single()
      .then(({ data }: { data: Note | null }) => {
        if (data) setNote(data as Note)
        setLoading(false)
      })
  }, [noteId])

  const autoSave = useCallback((fields: Partial<Note>) => {
    if (!note) return
    clearTimeout(saveTimeoutRef.current)
    setNote(prev => prev ? { ...prev, ...fields } : prev)
    saveTimeoutRef.current = setTimeout(async () => {
      await supabase.from('notes').update(fields).eq('id', note.id)
    }, 800)
  }, [note])

  if (!noteId) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 text-muted-foreground">
        <PenLine className="w-10 h-10 opacity-20" />
        <p className="text-sm">Select or create a note to start writing</p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!note) return null

  return (
    <div className="flex flex-col h-full w-full">
      <NoteToolbar note={note} onUpdate={autoSave} />

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        <div className="max-w-3xl mx-auto px-8 py-10">
          {/* Title */}
          <input
            value={note.title}
            onChange={e => autoSave({ title: e.target.value })}
            placeholder="Untitled"
            className="w-full text-4xl font-playfair font-bold bg-transparent border-none
                       outline-none placeholder:text-muted-foreground/40 mb-6 resize-none"
          />

          {/* Tags */}
          <TagInput
            tags={note.tags}
            onChange={tags => autoSave({ tags })}
          />

          {/* Rich editor */}
          <div className="mt-6">
            <RichEditor
              noteId={note.id}
              initialContent={note.content}
              onChange={(content, text) =>
                autoSave({ content, content_text: text })
              }
            />
          </div>
        </div>
      </div>
    </div>
  )
}
