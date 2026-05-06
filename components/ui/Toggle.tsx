'use client'

import { useEffect, useState } from 'react'
import { Sun, Moon } from 'lucide-react'

export default function Toggle() {
  const [isDark, setIsDark] = useState<boolean>(false)

  useEffect(() => {
    const stored = localStorage.getItem('theme')
    if (stored) setIsDark(stored === 'dark')
    else setIsDark(document.documentElement.classList.contains('dark'))
  }, [])

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [isDark])

  return (
    <button
      onClick={() => setIsDark(s => !s)}
      className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-muted/30 hover:bg-muted/40 transition"
      aria-label="Toggle theme"
    >
      {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  )
}
