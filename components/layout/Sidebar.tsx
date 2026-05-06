'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  FileText, Archive, LogOut, ChevronDown, ChevronRight, Hash,
  Sun, Moon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useFolders } from '@/hooks/useFolders'
import { useNotes } from '@/hooks/useNotes'
import { createClient } from '@/lib/supabase'
import CreateFolderDialog from '@/components/folders/CreateFolderDialog'
import type { User } from '@supabase/supabase-js'

const NAV = [
  { href: '/notes', label: 'All Notes', icon: FileText },
  { href: '/notes?archived=true', label: 'Archive', icon: Archive },
]

const SAMPLE_TAGS = ['idea', 'work', 'personal', 'todo']

export default function Sidebar({ user }: { user: User }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const { folders, createFolder } = useFolders()
  const { notes } = useNotes()
  const [foldersOpen, setFoldersOpen] = useState(true)
  const [tagsOpen, setTagsOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [isGuest, setIsGuest] = useState(false)
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    setIsGuest(localStorage.getItem('guest') === '1')
    const stored = localStorage.getItem('theme')
    if (stored) setIsDark(stored === 'dark')
    else setIsDark(document.documentElement.classList.contains('dark'))
  }, [])

  const toggleTheme = () => {
    const newIsDark = !isDark
    setIsDark(newIsDark)
    if (newIsDark) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }

  async function signOut() {
    await supabase.auth.signOut()
    localStorage.removeItem('guest')
    router.push('/')
  }

  const initials = (user.user_metadata?.full_name || user.email || 'U')
    .split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2)

  const pinnedNotes = notes.filter(n => n.is_pinned).slice(0, 3)

  return (
    <>
      <aside className="flex flex-col w-[280px] h-screen bg-background p-4 gap-4 overflow-hidden">
        {/* Logo */}
        <div className="flex items-center gap-3 px-3 py-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#6366F1] flex items-center justify-center text-white font-bold shadow-md">
            N
          </div>
          <div className="font-playfair font-bold text-base">Notevo</div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto scrollbar-thin space-y-0.5">
          {/* Main nav */}
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 hover:scale-105 origin-left',
                pathname === href.split('?')[0] || (pathname === '/notes' && href === '/notes')
                  ? 'bg-primary/10 text-primary font-medium border border-primary/20'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          ))}

          {/* Pinned Notes */}
          {pinnedNotes.length > 0 && (
            <div className="pt-4">
              <p className="px-3 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Pinned
              </p>
              <div className="space-y-1 mt-1">
                {pinnedNotes.map(note => (
                  <Link
                    key={note.id}
                    href={`/notes?note=${note.id}`}
                    title={note.title}
                    className="block px-3 py-2 text-xs rounded-lg bg-accent/30 hover:bg-accent/50 text-accent-foreground truncate transition-all duration-200 hover:scale-105 origin-left"
                  >
                    {note.title}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Folders */}
          <div className="pt-2">
            <button
              onClick={() => setFoldersOpen(!foldersOpen)}
              className="flex items-center gap-2 w-full px-3 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground transition-all duration-200"
            >
              {foldersOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              Folders
            </button>

            {foldersOpen && (
              <div className="mt-1 space-y-1">
                {folders.map(folder => (
                  <Link
                    key={folder.id}
                    href={`/notes?folder=${folder.id}`}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all duration-200 hover:scale-105 origin-left"
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ background: folder.color }}
                    />
                    <span className="flex-1 truncate">{folder.name}</span>
                    <span className="text-xs text-muted-foreground/60">{folder.note_count ?? 0}</span>
                  </Link>
                ))}
                {folders.length === 0 && !isGuest && (
                  <button
                    onClick={() => setCreateOpen(true)}
                    className="w-full px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted/40 rounded-lg transition-all duration-200"
                  >
                    + New Folder
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Tags */}
          <div className="pt-2">
            <button
              onClick={() => setTagsOpen(!tagsOpen)}
              className="flex items-center gap-2 w-full px-3 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground transition-all duration-200"
            >
              {tagsOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              Tags
            </button>

            {tagsOpen && (
              <div className="mt-1 space-y-1">
                {SAMPLE_TAGS.map(tag => (
                  <Link
                    key={tag}
                    href={`/notes?tag=${tag}`}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all duration-200 hover:scale-105 origin-left"
                  >
                    <Hash className="w-3 h-3" />
                    {tag}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* User Profile Card */}
        <div className="mt-auto px-3 py-3 rounded-xl bg-muted/40 border border-border/50 backdrop-blur-sm transition-all duration-200 hover:bg-muted/60">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#7C3AED] to-[#6366F1] text-white flex items-center justify-center text-sm font-bold shadow-md">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate">
                {isGuest ? 'Guest User' : user.user_metadata?.full_name || 'You'}
              </p>
              {!isGuest && (
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              )}
            </div>
          </div>

          {isGuest ? (
            <button
              onClick={signOut}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs rounded-lg bg-primary/10 hover:bg-primary/20 text-primary transition-all duration-200 hover:scale-105"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign in
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={toggleTheme}
                className="flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 text-xs rounded-lg bg-background hover:bg-secondary/50 text-muted-foreground hover:text-foreground transition-all duration-200 hover:scale-105"
              >
                {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={signOut}
                className="flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 text-xs rounded-lg bg-background hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all duration-200 hover:scale-105"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {!isGuest && (
        <CreateFolderDialog
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onCreate={createFolder}
        />
      )}
    </>
  )
}
