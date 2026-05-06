import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PenLine } from 'lucide-react'
import Toggle from '@/components/ui/Toggle'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Highlight from '@tiptap/extension-highlight'
import Link from '@tiptap/extension-link'

interface Props {
  params: { slug: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/shares/${params.slug}`)
    if (!res.ok) throw new Error('Not found')
    const share = await res.json()
    return {
      title: share.notes?.title || 'Shared Note',
      description: share.notes?.content ? share.notes.content.content?.[0]?.content?.[0]?.text : 'A shared note from Notevo',
    }
  } catch {
    return { title: 'Note Not Found' }
  }
}

export default async function PublicSharePage({ params }: Props) {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/shares/${params.slug}`,
      { cache: 'no-store' }
    )

    if (!res.ok) notFound()

    const share = await res.json()
    if (!share.notes) notFound()

    const note = share.notes
    const createdAt = new Date(note.created_at)
    const updatedAt = new Date(note.updated_at)

    return (
      <div className="min-h-screen bg-background">
        {/* Topbar */}
        <header className="w-full border-b py-3 px-4 backdrop-blur-md bg-background/60">
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#6366F1] flex items-center justify-center text-white font-bold shadow-md">
                N
              </div>
              <div>
                <div className="font-playfair font-bold text-sm">Notevo</div>
                <div className="text-xs text-muted-foreground">Public Share</div>
              </div>
            </div>
            <Toggle />
          </div>
        </header>

        {/* Content */}
        <main className="max-w-4xl mx-auto px-8 py-12">
          <div className="prose dark:prose-invert max-w-none">
            <h1 className="text-4xl font-playfair font-bold mb-2">{note.title}</h1>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
              <span>Shared note</span>
              <span>•</span>
              <span>Updated {updatedAt.toLocaleDateString()}</span>
            </div>

            {/* Read-only content */}
            <div className="rounded-lg border bg-card p-8">
              <PublicNoteContent content={note.content} />
            </div>
          </div>
        </main>
      </div>
    )
  } catch (error) {
    notFound()
  }
}

function PublicNoteContent({ content }: { content: any }) {
  if (!content) {
    return <p className="text-muted-foreground">No content available</p>
  }

  // Render Tiptap JSON content
  return (
    <div className="prose dark:prose-invert max-w-none">
      <ContentRenderer content={content} />
    </div>
  )
}

function ContentRenderer({ content }: { content: any }) {
  if (!content || !content.content) {
    return null
  }

  return (
    <>
      {content.content.map((node: any, idx: number) => {
        if (node.type === 'paragraph') {
          return (
            <p key={idx}>
              {node.content?.map((inline: any, i: number) => (
                <span key={i}>
                  {renderInline(inline)}
                </span>
              ))}
            </p>
          )
        }
        if (node.type === 'heading') {
          const level = node.attrs?.level || 1
          const Tag = `h${level}` as keyof JSX.IntrinsicElements
          return (
            <Tag key={idx}>
              {node.content?.map((inline: any, i: number) => (
                <span key={i}>{renderInline(inline)}</span>
              ))}
            </Tag>
          )
        }
        if (node.type === 'bulletList') {
          return (
            <ul key={idx}>
              {node.content?.map((item: any, i: number) => (
                <li key={i}>{renderNode(item)}</li>
              ))}
            </ul>
          )
        }
        if (node.type === 'orderedList') {
          return (
            <ol key={idx}>
              {node.content?.map((item: any, i: number) => (
                <li key={i}>{renderNode(item)}</li>
              ))}
            </ol>
          )
        }
        if (node.type === 'blockquote') {
          return (
            <blockquote key={idx}>
              {node.content?.map((inner: any, i: number) => (
                <div key={i}>{renderNode(inner)}</div>
              ))}
            </blockquote>
          )
        }
        if (node.type === 'codeBlock') {
          return (
            <pre key={idx}>
              <code>{node.content?.[0]?.text || ''}</code>
            </pre>
          )
        }
        if (node.type === 'horizontalRule') {
          return <hr key={idx} />
        }
        return null
      })}
    </>
  )
}

function renderNode(node: any): any {
  if (!node) return null
  if (node.type === 'paragraph') {
    return node.content?.map((inline: any, i: number) => (
      <span key={i}>{renderInline(inline)}</span>
    ))
  }
  return null
}

function renderInline(inline: any): any {
  if (!inline) return null
  if (inline.type === 'text') {
    let text = inline.text
    const marks = inline.marks || []

    marks.forEach((mark: any) => {
      if (mark.type === 'bold') text = <strong key={Math.random()}>{text}</strong>
      if (mark.type === 'italic') text = <em key={Math.random()}>{text}</em>
      if (mark.type === 'underline') text = <u key={Math.random()}>{text}</u>
      if (mark.type === 'strike') text = <s key={Math.random()}>{text}</s>
      if (mark.type === 'code') text = <code key={Math.random()}>{text}</code>
    })

    return text
  }
  if (inline.type === 'hardBreak') {
    return <br />
  }
  return null
}
