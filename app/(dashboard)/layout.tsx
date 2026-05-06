import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase-server'
import Sidebar from '@/components/layout/Sidebar'
import GuestBanner from '@/components/layout/GuestBanner'
import type { ReactNode } from 'react'

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const supabase = createServerClient()
  const { data: { session } } = await supabase.auth.getSession()

  // Allow guest mode or authenticated users
  if (!session) {
    redirect('/login')
  }

  const user = session.user

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar user={user} />
      <main className="flex-1 overflow-hidden flex flex-col">
        <GuestBanner />
        {children}
      </main>
    </div>
  )
}
