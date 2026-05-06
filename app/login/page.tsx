'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { Loader2, PenLine, Sun, Moon } from 'lucide-react'
import Button from '@/components/ui/Button'

export default function AuthPage() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [isDark, setIsDark] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const stored = localStorage.getItem('theme')
    if (stored) setIsDark(stored === 'dark')
    else setIsDark(document.documentElement.classList.contains('dark'))
  }, [])

  const toggleTheme = () => {
    const next = !isDark
    setIsDark(next)
    if (next) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    if (mode === 'signup') {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name } },
      })
      if (error) setError(error.message)
      else setSuccess('Check your email to confirm your account.')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError(error.message)
      else router.push('/notes')
    }
    setLoading(false)
  }

  function continueAsGuest() {
    localStorage.setItem('guest', '1')
    router.push('/notes')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8f6ff] via-[#f6f4ff] to-[#eef1ff] dark:from-[#0e0f14] dark:via-[#121321] dark:to-[#0b0c12] flex relative overflow-hidden">
      <button
        type="button"
        onClick={toggleTheme}
        className="absolute right-6 top-6 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-white/70 text-muted-foreground shadow-sm backdrop-blur transition-smooth hover:text-foreground dark:border-white/10 dark:bg-black/40"
        aria-label="Toggle dark mode"
      >
        {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>
      {/* Global background blobs */}
      <div className="pointer-events-none absolute inset-0">
        <div className="blob blob-1 bg-[#7C3AED]/20 -left-24 -top-24" />
        <div className="blob blob-2 bg-[#6366F1]/20 right-[-140px] top-10" />
        <div className="blob blob-3 bg-[#7C3AED]/15 right-10 bottom-[-120px]" />
      </div>
      {/* Left branding */}
      <div className="hidden lg:flex w-1/2 relative items-center justify-center bg-brand-gradient text-white p-12 overflow-hidden">
        <div className="absolute -left-24 -top-24 w-72 h-72 rounded-full opacity-25 blur-3xl bg-white/10 float-slow" />
        <div className="absolute right-0 bottom-0 w-96 h-96 rounded-full opacity-10 blur-2xl bg-black/10" />

        <div className="z-10 max-w-md fade-in-up">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-white font-bold shadow-lg shadow-white/10">N</div>
            <div>
              <div className="text-2xl font-playfair font-bold">Notevo</div>
              <div className="text-sm">Notes reimagined</div>
            </div>
          </div>

          <h2 className="text-4xl font-playfair font-bold leading-tight mb-4">Your thoughts, beautifully organised.</h2>
          <p className="text-white/80">Rich-text notes. Real-time sync. Folders, tags, and focus mode — all in one place.</p>

          <div className="mt-10">
            <Button variant="outline" className="transition-smooth hover:translate-y-[-1px] hover:bg-white/10">Learn more</Button>
          </div>
        </div>
      </div>

      {/* Right - form */}
      <div className="flex-1 flex items-center justify-center p-8 relative">
        <div className="w-full max-w-md glass-card fade-in-up shadow-[0_24px_80px_rgba(17,24,39,0.12)] border border-white/40 dark:border-white/10 backdrop-blur-xl bg-white/70 dark:bg-black/40">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <PenLine className="w-6 h-6 text-primary" />
              <div className="text-xl font-playfair font-bold">Notevo</div>
            </div>
            <div className="text-sm text-muted-foreground">Welcome</div>
          </div>

          <h1 className="text-2xl font-semibold mb-2 text-foreground">{mode === 'signin' ? 'Welcome back' : 'Create an account'}</h1>
          <p className="text-sm text-muted-foreground mb-6">{mode === 'signin' ? 'Sign in to access your notes' : 'Create an account to save your notes securely'}</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="text-sm font-medium mb-1.5 block">Full name</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Ada Lovelace"
                  required
                  className="w-full h-11 px-3 rounded-xl border bg-background/70 text-sm transition-smooth focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary/40 hover:border-primary/30"
                />
              </div>
            )}

            <div>
              <label className="text-sm font-medium mb-1.5 block">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full h-11 px-3 rounded-xl border bg-background/70 text-sm transition-smooth focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary/40 hover:border-primary/30"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                className="w-full h-11 px-3 rounded-xl border bg-background/70 text-sm transition-smooth focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary/40 hover:border-primary/30"
              />
            </div>

            {error && <p className="text-sm text-destructive bg-destructive/10 rounded-xl px-3 py-2">{error}</p>}
            {success && <p className="text-sm text-green-600 bg-green-50 dark:bg-green-950/30 rounded-xl px-3 py-2">{success}</p>}

            <div className="flex flex-col gap-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-2xl text-white bg-gradient-to-r from-[#7C3AED] to-[#6366F1] flex items-center justify-center gap-2 transition-smooth hover:translate-y-[-1px] hover:shadow-lg hover:shadow-primary/20 active:translate-y-0"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {mode === 'signin' ? 'Sign in' : 'Create account'}
              </button>

              <Button variant="outline" onClick={continueAsGuest} className="transition-smooth hover:translate-y-[-1px]">Continue as Guest</Button>

              <div className="flex items-center justify-center gap-3">
                <hr className="flex-1 border-t" />
                <span className="text-xs text-muted-foreground">or</span>
                <hr className="flex-1 border-t" />
              </div>

              <div className="flex gap-2">
                <Button variant="ghost" className="flex-1 transition-smooth hover:translate-y-[-1px]">Continue with Google</Button>
                <Button variant="ghost" className="flex-1 transition-smooth hover:translate-y-[-1px]">Continue with GitHub</Button>
              </div>
            </div>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            {mode === 'signin' ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button
              onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError('') }}
              className="text-primary font-medium hover:underline transition-smooth"
            >
              {mode === 'signin' ? 'Create account' : 'Sign in'}
            </button>
          </p>

        </div>
      </div>
    </div>
  )
}
