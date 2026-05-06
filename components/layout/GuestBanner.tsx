'use client'

import { useEffect, useState } from 'react'
import { AlertCircle, X } from 'lucide-react'

export default function GuestBanner() {
  const [isGuest, setIsGuest] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    setIsGuest(localStorage.getItem('guest') === '1')
  }, [])

  if (!isGuest || dismissed) return null

  return (
    <div className="flex items-center gap-3 px-4 py-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 rounded-lg mx-4 mt-4">
      <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-500 shrink-0" />
      <div className="flex-1">
        <p className="text-sm text-amber-900 dark:text-amber-200">
          <strong>Guest mode</strong> — Your notes are temporary and will be lost after this session.
        </p>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="text-amber-600 dark:text-amber-500 hover:text-amber-700"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}
