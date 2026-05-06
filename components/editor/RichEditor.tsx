'use client'

import { useEffect, useRef, useCallback, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import Underline from '@tiptap/extension-underline'
import Highlight from '@tiptap/extension-highlight'
import Link from '@tiptap/extension-link'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  Highlighter, List, ListOrdered, CheckSquare, Quote,
  Code, Heading1, Heading2, Link as LinkIcon, Minus,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSocket } from '@/hooks/useSocket'
import { createClient } from '@/lib/supabase'

interface Props {
  noteId: string
  initialContent: any
  onChange: (content: any, text: string) => void
}

export default function RichEditor({ noteId, initialContent, onChange }: Props) {
  const supabase = createClient()
  const userRef = useRef<any>(null)
  const isRemoteUpdateRef = useRef(false)
  const [saveStatus, setSaveStatus] = useState<'Saving' | 'Saved' | 'Offline' | 'Idle'>('Idle')
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null)
  const saveTimerRef = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      userRef.current = data.user
    })
  }, [supabase])

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Highlight,
      TaskList,
      TaskItem.configure({ nested: true }),
      Link.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder: 'Start writing…' }),
    ],
    content: initialContent || '',
    immediatelyRender: false,

    onUpdate({ editor }) {
      if (isRemoteUpdateRef.current) return
      const json = editor.getJSON()
      const text = editor.getText()
      onChange(json, text)
      emitUpdate(json, text)
    },
  })

  const { emitUpdate } = useSocket({
    noteId,
    userId: userRef.current?.id || 'anon',
    userName: userRef.current?.user_metadata?.full_name || 'Someone',
    onRemoteUpdate: useCallback((payload: any) => {
      if (!editor || payload.userId === userRef.current?.id) return
      isRemoteUpdateRef.current = true

      const { from, to } = editor.state.selection
      editor.commands.setContent(payload.content, {})

      try {
        editor.commands.setTextSelection({ from, to })
      } catch {}

      isRemoteUpdateRef.current = false
    }, [editor]),
  })

  useEffect(() => {
    if (!editor) return

    function handleUpdate() {
      if (!navigator.onLine) {
        setSaveStatus('Offline')
        return
      }
      setSaveStatus('Saving')
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
      saveTimerRef.current = setTimeout(() => {
        setSaveStatus('Saved')
        setLastSavedAt(Date.now())
        setTimeout(() => setSaveStatus('Idle'), 1600)
      }, 800)
    }

    editor.on('update', handleUpdate)
    return () => {
      editor.off('update', handleUpdate)
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    }
  }, [editor])

  if (!editor) return null

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <EditorToolbar editor={editor} />
        <div className="text-sm text-muted-foreground flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                saveStatus === 'Saving'
                  ? 'bg-primary spin'
                  : saveStatus === 'Saved'
                    ? 'bg-green-500'
                    : saveStatus === 'Offline'
                      ? 'bg-destructive'
                      : 'bg-muted'
              }`}
            />
            <span>
              {saveStatus === 'Saving' && 'Saving...'}
              {saveStatus === 'Saved' && 'Saved ✓'}
              {saveStatus === 'Offline' && 'Offline'}
              {saveStatus === 'Idle' && lastSavedAt && `Saved ${new Date(lastSavedAt).toLocaleTimeString()}`}
            </span>
          </div>
        </div>
      </div>

      <EditorContent editor={editor} className="min-h-[60vh]" />
    </div>
  )
}

function EditorToolbar({ editor }: { editor: any }) {
  function setLink() {
    const url = window.prompt('URL:')
    if (url) editor.chain().focus().setLink({ href: url }).run()
  }

  const tools = [
    { icon: Heading1,      action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(), active: editor.isActive('heading', { level: 1 }), title: 'H1' },
    { icon: Heading2,      action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), active: editor.isActive('heading', { level: 2 }), title: 'H2' },
    { type: 'sep' },
    { icon: Bold,          action: () => editor.chain().focus().toggleBold().run(),          active: editor.isActive('bold'),      title: 'Bold' },
    { icon: Italic,        action: () => editor.chain().focus().toggleItalic().run(),        active: editor.isActive('italic'),    title: 'Italic' },
    { icon: UnderlineIcon, action: () => editor.chain().focus().toggleUnderline().run(),     active: editor.isActive('underline'), title: 'Underline' },
    { icon: Strikethrough, action: () => editor.chain().focus().toggleStrike().run(),        active: editor.isActive('strike'),    title: 'Strike' },
    { icon: Highlighter,   action: () => editor.chain().focus().toggleHighlight().run(),     active: editor.isActive('highlight'), title: 'Highlight' },
    { type: 'sep' },
    { icon: List,          action: () => editor.chain().focus().toggleBulletList().run(),    active: editor.isActive('bulletList'),  title: 'Bullet list' },
    { icon: ListOrdered,   action: () => editor.chain().focus().toggleOrderedList().run(),   active: editor.isActive('orderedList'), title: 'Numbered list' },
    { icon: CheckSquare,   action: () => editor.chain().focus().toggleTaskList().run(),      active: editor.isActive('taskList'),    title: 'Task list' },
    { type: 'sep' },
    { icon: Quote,         action: () => editor.chain().focus().toggleBlockquote().run(),    active: editor.isActive('blockquote'), title: 'Quote' },
    { icon: Code,          action: () => editor.chain().focus().toggleCodeBlock().run(),     active: editor.isActive('codeBlock'),  title: 'Code block' },
    { icon: LinkIcon,      action: setLink,                                                  active: editor.isActive('link'),       title: 'Link' },
    { icon: Minus,         action: () => editor.chain().focus().setHorizontalRule().run(),   active: false,                         title: 'Divider' },
  ]

  return (
    <div className="flex flex-wrap items-center gap-0.5 p-1.5 bg-secondary/60 rounded-lg border sticky top-0 z-10">
      {tools.map((tool, i) => {
        if (tool.type === 'sep') {
          return <div key={i} className="w-px h-5 bg-border mx-0.5" />
        }
        const Icon = tool.icon!
        return (
          <button
            key={i}
            onClick={tool.action}
            title={tool.title}
            className={cn(
              'p-1.5 rounded transition-colors',
              tool.active
                ? 'bg-primary text-white'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
            )}
          >
            <Icon className="w-3.5 h-3.5" />
          </button>
        )
      })}
    </div>
  )
}