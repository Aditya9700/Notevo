'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import type { Note, NoteCreatePayload, NoteUpdatePayload } from '@/types'

export function useNotes(folderId?: string | null, tag?: string | null) {
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchNotes = useCallback(async () => {
    setLoading(true)

    let query = supabase
      .from('notes')
      .select(`
        *,
        folder:folders(id, name, color, icon)
      `)
      .eq('is_archived', false)
      .order('is_pinned', { ascending: false })
      .order('updated_at', { ascending: false })

    if (folderId) query = query.eq('folder_id', folderId)
    if (tag) query = query.contains('tags', [tag])

    const { data, error } = await query

    if (error) {
      // Error fetching notes - handled by loading state
    } else if (data) {
      setNotes(data as Note[])
    }

    setLoading(false)
  }, [folderId, tag, supabase])

  useEffect(() => {
    fetchNotes()
  }, [fetchNotes])

  const createNote = async (payload: NoteCreatePayload = {}) => {
    const { data, error } = await supabase
      .from('notes')
      .insert({ title: 'Untitled', ...payload })
      .select(`
        *,
        folder:folders(id, name, color, icon)
      `)
      .single()

    if (error) {
      return null
    }

    if (data) {
      setNotes(prev => [data as Note, ...prev])
      return data as Note
    }

    return null
  }

  const updateNote = async (id: string, payload: NoteUpdatePayload) => {
    const { data, error } = await supabase
      .from('notes')
      .update(payload)
      .eq('id', id)
      .select(`
        *,
        folder:folders(id, name, color, icon)
      `)
      .single()

    if (error) {
      return
    }

    if (data) {
      setNotes(prev =>
        prev.map(n => (n.id === id ? (data as Note) : n))
      )
    }
  }

  const deleteNote = async (id: string) => {
    const { error } = await supabase.from('notes').delete().eq('id', id)

    if (error) {
      return
    }

    setNotes(prev => prev.filter(n => n.id !== id))
  }

  const archiveNote = async (id: string) => {
    await updateNote(id, { is_archived: true })
    setNotes(prev => prev.filter(n => n.id !== id))
  }

  const togglePin = async (id: string, current: boolean) => {
    await updateNote(id, { is_pinned: !current })
  }

  return {
    notes,
    loading,
    fetchNotes,
    createNote,
    updateNote,
    deleteNote,
    archiveNote,
    togglePin,
  }
}