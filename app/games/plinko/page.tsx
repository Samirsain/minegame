'use client'

import { PlinkoGame } from '@/components/games/plinko-game'
import { WalletProvider, useWallet } from '@/lib/wallet-context'
import { UserProvider } from '@/lib/user-context'
import { GameOutcomeProvider } from '@/lib/game-outcome-controller'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'

function PlinkoHeader() {
  const router = useRouter()
  const { balance } = useWallet()
  return (
    <header className="flex items-center justify-between px-4 h-12 shrink-0 relative z-10">
      <motion.button
        onClick={() => router.back()}
        whileTap={{ scale: 0.85 }}
        className="w-8 h-8 rounded-full flex items-center justify-center"
        style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}
      >
        <span className="material-symbols-outlined text-white/70 text-lg leading-none">arrow_back</span>
      </motion.button>

      {/* PLINKO brand */}
      <span className="font-black text-xl tracking-widest uppercase"
        style={{
          fontFamily: "'Outfit', sans-serif",
          background: 'linear-gradient(135deg, #fbbf24, #f97316)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          filter: 'drop-shadow(0 0 8px rgba(251,191,36,0.5))',
        }}>
        PLINKO
      </span>

      {/* Balance */}
      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full"
        style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}>
        <span className="material-symbols-outlined text-yellow-400 text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>monetization_on</span>
        <span className="text-white font-bold text-xs" style={{ fontFamily: "'Outfit', sans-serif" }}>₹{balance.toFixed(0)}</span>
      </div>
    </header>
  )
}

export default function PlinkoPage() {
  return (
    <WalletProvider>
      <UserProvider>
        <GameOutcomeProvider>
          <div
            className="game-viewport no-bounce"
            style={{
              background: 'linear-gradient(160deg, #0d1b4e 0%, #1a0d5a 40%, #0d2247 100%)',
            }}
          >
            <PlinkoHeader />
            <div className="flex-1 flex flex-col overflow-hidden">
              <PlinkoGame />
            </div>
          </div>
        </GameOutcomeProvider>
      </UserProvider>
    </WalletProvider>
  )
}
