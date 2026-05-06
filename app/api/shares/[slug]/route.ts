import { createClient } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const supabase = createClient()

  try {
    const { data: share, error: shareError } = await supabase
      .from('shares')
      .select(`
        *,
        notes(
          id,
          title,
          content,
          created_at,
          updated_at
        )
      `)
      .eq('slug', params.slug)
      .eq('is_active', true)
      .single()

    if (shareError || !share) {
      return NextResponse.json({ error: 'Share not found' }, { status: 404 })
    }

    return NextResponse.json(share)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
