import { createClient } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const supabase = createClient()
  const { searchParams } = new URL(req.url)
  const archived = searchParams.get('archived') === 'true'
  const folderId = searchParams.get('folder')
  const tag = searchParams.get('tag')
  const query = searchParams.get('q') // search query

  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    let qb = supabase
      .from('notes')
      .select(`
        *,
        folder:folders(id, name, color, icon)
      `)
      .eq('user_id', user.id)
      .eq('is_archived', archived)
      .order('is_pinned', { ascending: false })
      .order('updated_at', { ascending: false })

    if (folderId) qb = qb.eq('folder_id', folderId)
    if (tag) qb = qb.contains('tags', [tag])
    if (query) {
      qb = qb.or(`title.ilike.%${query}%,content_text.ilike.%${query}%`)
    }

    const { data, error } = await qb

    if (error) throw error
    return NextResponse.json(data)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const supabase = createClient()
  const body = await req.json()

  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data, error } = await supabase
      .from('notes')
      .insert({
        user_id: user.id,
        title: body.title || 'Untitled',
        content: body.content,
        content_text: body.content_text,
        tags: body.tags || [],
        folder_id: body.folder_id || null,
      })
      .select(`
        *,
        folder:folders(id, name, color, icon)
      `)
      .single()

    if (error) throw error
    return NextResponse.json(data, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
