'use client'

import { ColorPredictionGame } from '@/components/games/color-prediction-game'
import { WalletProvider } from '@/lib/wallet-context'
import { UserProvider } from '@/lib/user-context'
import { GameOutcomeProvider } from '@/lib/game-outcome-controller'
import { useRouter } from 'next/navigation'

export default function ColorPredictionPage() {
  return (
    <WalletProvider>
      <UserProvider>
        <GameOutcomeProvider>
          <div className="game-viewport no-bounce" style={{ background: '#2A1010' }}>
            {/* Custom top bar */}
            <TopBar />
            <div className="flex-1 flex flex-col overflow-hidden">
              <ColorPredictionGame />
            </div>
          </div>
        </GameOutcomeProvider>
      </UserProvider>
    </WalletProvider>
  )
}

function TopBar() {
  const router = useRouter()
  return (
    <header className="sticky top-0 z-40 flex items-center justify-between px-3 h-12" style={{ background: '#3D1A1A' }}>
      <button onClick={() => router.back()} className="text-white/60 hover:text-white p-1">
        <span className="material-symbols-outlined text-xl">arrow_back</span>
      </button>
      <span className="text-white font-heading font-bold text-sm">WinGo</span>
      <button className="text-white/60 hover:text-white p-1">
        <span className="material-symbols-outlined text-xl">headset_mic</span>
      </button>
    </header>
  )
}
