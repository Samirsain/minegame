'use client'

import { MinesGame } from '@/components/games/mines-game'
import { TopAppBar } from '@/components/top-app-bar'
import { WalletProvider } from '@/lib/wallet-context'
import { UserProvider } from '@/lib/user-context'
import { GameOutcomeProvider } from '@/lib/game-outcome-controller'

export default function MinesPage() {
  return (
    <WalletProvider>
      <UserProvider>
        <GameOutcomeProvider>
          <div className="game-viewport no-bounce bg-[#0F0E0C]">
            <TopAppBar showBack={true} />
            <div className="flex-1 flex flex-col overflow-hidden">
              <MinesGame />
            </div>
          </div>
        </GameOutcomeProvider>
      </UserProvider>
    </WalletProvider>
  )
}
