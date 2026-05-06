'use client'

import Toggle from '@/components/ui/Toggle'
import Button from '@/components/ui/Button'
import { PenLine } from 'lucide-react'
import { useEffect, useState } from 'react'

export default function Topbar() {
  const [isGuest, setIsGuest] = useState(false)

  useEffect(() => {
    setIsGuest(localStorage.getItem('guest') === '1')
  }, [])

  return (
    <header className="w-full border-b py-3 px-4 backdrop-blur-md bg-background/60">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#6366F1] flex items-center justify-center text-white font-bold shadow-md">
            N
          </div>
          <div className="hidden sm:block">
            <div className="font-playfair font-bold">Notevo</div>
            <div className="text-xs text-muted-foreground">Notes reimagined</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isGuest ? (
            <div className="text-sm text-muted-foreground mr-2">Guest User</div>
          ) : null}
          <Toggle />
          <Button variant="ghost" className="hidden sm:inline-flex">Upgrade</Button>
        </div>
      </div>
    </header>
  )
}
