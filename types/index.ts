export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export interface Folder {
  id: string
  user_id: string
  name: string
  color: string
  icon: string
  created_at: string
  updated_at: string
  note_count?: number
}

export interface Note {
  id: string
  user_id: string
  folder_id: string | null
  title: string
  content: Json | null
  content_text: string | null
  tags: string[]
  is_pinned: boolean
  is_archived: boolean
  created_at: string
  updated_at: string
  folder?: Folder
}

export interface NoteCreatePayload {
  title?: string
  folder_id?: string | null
  content?: Json
  content_text?: string
  tags?: string[]
}

export interface NoteUpdatePayload extends Partial<NoteCreatePayload> {
  is_pinned?: boolean
  is_archived?: boolean
}

export type SortOption = 'updated_at' | 'created_at' | 'title'
export type ViewMode = 'list' | 'grid'

// Socket events
export interface SocketNoteUpdate {
  noteId: string
  userId: string
  title?: string
  content?: Json
  content_text?: string
}

export interface Share {
  id: string
  note_id: string
  user_id: string
  slug: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface PublicNoteView {
  id: string
  title: string
  content: Json | null
  created_at: string
  updated_at: string
}

