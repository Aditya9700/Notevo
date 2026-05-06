'use client'

import { useState, KeyboardEvent } from 'react'
import { X, Hash } from 'lucide-react'

interface Props {
  tags: string[]
  onChange: (tags: string[]) => void
}

export default function TagInput({ tags, onChange }: Props) {
  const [input, setInput] = useState('')

  function addTag(raw: string) {
    const tag = raw.toLowerCase().trim().replace(/[^a-z0-9-]/g, '')
    if (tag && !tags.includes(tag)) onChange([...tags, tag])
    setInput('')
  }

  function removeTag(tag: string) {
    onChange(tags.filter(t => t !== tag))
  }

  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',' || e.key === ' ') {
      e.preventDefault()
      if (input) addTag(input)
    } else if (e.key === 'Backspace' && !input && tags.length > 0) {
      removeTag(tags[tags.length - 1])
    }
  }

  return (
    <div className="flex flex-wrap gap-1.5 items-center min-h-7">
      {tags.map(tag => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full
                     bg-primary/10 text-primary text-xs"
        >
          <Hash className="w-2.5 h-2.5" />
          {tag}
          <button
            onClick={() => removeTag(tag)}
            className="hover:text-primary/60 transition-colors"
          >
            <X className="w-2.5 h-2.5" />
          </button>
        </span>
      ))}
      <input
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={onKey}
        onBlur={() => input && addTag(input)}
        placeholder={tags.length === 0 ? 'Add tags…' : ''}
        className="bg-transparent text-xs outline-none text-muted-foreground
                   placeholder:text-muted-foreground/40 min-w-16 h-6"
      />
    </div>
  )
}
