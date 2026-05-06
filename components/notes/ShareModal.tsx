'use client'

import { useState, useEffect } from 'react'
import { Copy, Check, X } from 'lucide-react'
import Button from '@/components/ui/Button'

interface ShareModalProps {
  open: boolean
  noteId: string
  onClose: () => void
}

export default function ShareModal({ open, noteId, onClose }: ShareModalProps) {
  const [share, setShare] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open && !share) {
      generateOrFetchShare()
    }
  }, [open])

  async function generateOrFetchShare() {
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/shares', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ noteId }),
      })

      if (!res.ok) throw new Error('Failed to generate share link')

      const data = await res.json()
      setShare(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function copyToClipboard() {
    if (!share) return
    const url = `${window.location.origin}/share/${share.slug}`
    navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="glass-modal max-w-md w-full">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Share note</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error ? (
          <p className="text-sm text-destructive mb-4">{error}</p>
        ) : loading ? (
          <div className="flex items-center justify-center py-6">
            <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary border-t-transparent" />
          </div>
        ) : share ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              This link lets anyone view your note without signing in.
            </p>

            <div className="flex gap-2">
              <input
                type="text"
                value={`${window.location.origin}/share/${share.slug}`}
                readOnly
                className="flex-1 px-3 py-2 rounded-xl border bg-background text-sm"
              />
              <Button
                variant="primary"
                onClick={copyToClipboard}
                className="gap-2"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy
                  </>
                )}
              </Button>
            </div>

            <div className="text-xs text-muted-foreground">
              <p>✓ Anyone with this link can read the note</p>
              <p>✓ The note content is displayed read-only</p>
              <p>✓ No signup required</p>
            </div>
          </div>
        ) : null}

        <div className="flex gap-2 mt-6">
          <Button variant="outline" className="flex-1" onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  )
}
