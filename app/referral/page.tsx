'use client'

import { ReferralSection } from '@/components/referral-section'
import { LeaderboardSection } from '@/components/leaderboard-section'
import { GameRulesSection } from '@/components/game-rules-section'
import { WalletProvider } from '@/lib/wallet-context'
import { UserProvider } from '@/lib/user-context'
import { TopAppBar } from '@/components/top-app-bar'
import { BottomNav } from '@/components/bottom-nav'

export default function ReferralPage() {
  return (
    <WalletProvider>
      <UserProvider>
        <div className="min-h-screen flex flex-col bg-background overflow-x-hidden">
          <TopAppBar />
          <main className="flex-1 pt-20 pb-nav px-page space-y-6">
            <img src="/assets/banner/refer.webp" alt="Referral Promo Banner" className="w-full h-auto object-contain rounded-2xl" />
            <ReferralSection />
            <LeaderboardSection />
            <GameRulesSection />
          </main>
          <BottomNav />
        </div>
      </UserProvider>
    </WalletProvider>
  )
}
