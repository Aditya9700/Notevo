import { createClient } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

function generateSlug(length = 8): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  let slug = ''
  for (let i = 0; i < length; i++) {
    slug += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return slug
}

export async function POST(req: NextRequest) {
  const supabase = createClient()
  const { noteId } = await req.json()

  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Verify user owns the note
    const { data: note } = await supabase
      .from('notes')
      .select('id')
      .eq('id', noteId)
      .eq('user_id', user.id)
      .single()

    if (!note) {
      return NextResponse.json({ error: 'Note not found' }, { status: 404 })
    }

    // Check if share already exists
    const { data: existingShare } = await supabase
      .from('shares')
      .select('*')
      .eq('note_id', noteId)
      .eq('user_id', user.id)
      .single()

    if (existingShare && existingShare.is_active) {
      return NextResponse.json(existingShare)
    }

    // Create new share
    const slug = generateSlug()
    const { data, error } = await supabase
      .from('shares')
      .insert({
        note_id: noteId,
        user_id: user.id,
        slug,
        is_active: true,
      })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json(data, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
