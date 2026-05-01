'use client'

import { TopAppBar } from '@/components/top-app-bar'
import { BottomNav } from '@/components/bottom-nav'
import { ProfileDashboard } from '@/components/profile-dashboard'
import { UserProvider } from '@/lib/user-context'
import { WalletProvider } from '@/lib/wallet-context'

export default function ProfilePage() {
  return (
    <UserProvider>
      <WalletProvider>
        <div className="min-h-screen flex flex-col bg-background overflow-x-hidden">
          <TopAppBar />
          <main className="flex-1 pt-20 pb-nav px-page">
            <ProfileDashboard />
          </main>
          <BottomNav />
        </div>
      </WalletProvider>
    </UserProvider>
  )
}
