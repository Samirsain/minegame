'use client'

import { TopAppBar } from '@/components/top-app-bar'
import { LudoDiceGame } from '@/components/games/ludo-dice-game'
import { WalletProvider } from '@/lib/wallet-context'
import { UserProvider } from '@/lib/user-context'
import { GameOutcomeProvider } from '@/lib/game-outcome-controller'

export default function LudoDicePage() {
  return (
    <WalletProvider>
      <UserProvider>
        <GameOutcomeProvider>
          <div className="game-viewport no-bounce bg-background">
            <TopAppBar />
            <div className="flex-1 flex flex-col overflow-hidden">
              <LudoDiceGame />
            </div>
          </div>
        </GameOutcomeProvider>
      </UserProvider>
    </WalletProvider>
  )
}
