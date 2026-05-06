'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import type { Folder } from '@/types'

export function useFolders() {
  const [folders, setFolders] = useState<Folder[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchFolders = useCallback(async () => {
    setLoading(true)

    const { data, error } = await supabase
      .from('folders')
      .select('*')
      .order('name')

    if (error) {
      // Error fetching folders - handled by loading state
    } else if (data) {
      setFolders(data)
    }

    setLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchFolders()
  }, [fetchFolders])

  const createFolder = async (
    name: string,
    color = '#6366f1',
    icon = 'folder'
  ) => {
    const { data, error } = await supabase
      .from('folders')
      .insert({ name, color, icon })
      .select()
      .single()

    if (error) {
      return null
    }

    if (data) {
      setFolders(prev => [...prev, { ...data, note_count: 0 }])
      return data
    }

    return null
  }

  const updateFolder = async (id: string, payload: Partial<Folder>) => {
    const { data, error } = await supabase
      .from('folders')
      .update(payload)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return
    }

    if (data) {
      setFolders(prev =>
        prev.map(f => (f.id === id ? { ...f, ...data } : f))
      )
    }
  }

  const deleteFolder = async (id: string) => {
    const { error } = await supabase.from('folders').delete().eq('id', id)

    if (error) {
      return
    }

    setFolders(prev => prev.filter(f => f.id !== id))
  }

  return {
    folders,
    loading,
    fetchFolders,
    createFolder,
    updateFolder,
    deleteFolder,
  }
}