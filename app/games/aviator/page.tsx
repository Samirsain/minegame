'use client'

import { AviatorGame } from '@/components/games/aviator-game'
import { WalletProvider, useWallet } from '@/lib/wallet-context'
import { UserProvider } from '@/lib/user-context'
import { GameOutcomeProvider } from '@/lib/game-outcome-controller'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'

// ─── Wallet Badge ─────────────────────────────────────────────────────────────
function WalletBadge() {
  const { balance } = useWallet()
  return (
    <motion.div
      initial={{ scale: 0.85, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 280, damping: 22, delay: 0.15 }}
      className="relative flex items-center gap-1.5 px-3 py-1 rounded-full overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, rgba(249,115,22,0.22) 0%, rgba(22,163,74,0.14) 100%)',
        border: '1px solid rgba(249,115,22,0.35)',
        boxShadow: '0 0 16px rgba(249,115,22,0.20)',
      }}
    >
      {/* shimmer sweep */}
      <motion.span
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.09) 50%, transparent 100%)',
        }}
        animate={{ x: ['-100%', '200%'] }}
        transition={{ repeat: Infinity, duration: 2.6, ease: 'linear', repeatDelay: 1.8 }}
      />

      <motion.span
        className="material-symbols-outlined text-sm leading-none"
        style={{
          color: '#F97316',
          fontVariationSettings: "'FILL' 1",
        }}
        animate={{ scale: [1, 1.18, 1] }}
        transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
      >
        monetization_on
      </motion.span>

      <span
        className="font-extrabold text-xs text-white tracking-wide"
        style={{ fontFamily: "'Outfit', sans-serif" }}
      >
        ₹{balance.toFixed(2)}
      </span>
    </motion.div>
  )
}

// ─── Aviator Header ───────────────────────────────────────────────────────────
function AviatorHeader() {
  const router = useRouter()

  return (
    <header
      className="sticky top-0 z-40 flex items-center justify-between px-4 h-14 overflow-hidden"
      style={{
        background: 'linear-gradient(100deg, #0a1a0e 0%, #0f1f14 45%, #0d1a0a 100%)',
        borderBottom: '1px solid rgba(22,163,74,0.18)',
        boxShadow: '0 2px 24px rgba(0,0,0,0.55)',
      }}
    >
      {/* bottom glow line — orange→green */}
      <div
        className="absolute bottom-0 left-0 right-0 h-px pointer-events-none"
        style={{
          background: 'linear-gradient(90deg, transparent, #F97316 30%, #16A34A 70%, transparent)',
          opacity: 0.65,
        }}
      />

      {/* top inner highlight */}
      <div
        className="absolute top-0 left-0 right-0 h-px pointer-events-none"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.07), transparent)',
        }}
      />

      {/* Back button */}
      <motion.button
        onClick={() => router.back()}
        whileTap={{ scale: 0.82 }}
        whileHover={{ scale: 1.08 }}
        className="relative w-8 h-8 flex items-center justify-center rounded-full shrink-0"
        style={{
          background: 'rgba(22,163,74,0.12)',
          border: '1px solid rgba(22,163,74,0.28)',
        }}
      >
        <span
          className="material-symbols-outlined text-lg leading-none"
          style={{ color: '#16A34A' }}
        >
          arrow_back
        </span>
      </motion.button>

      {/* Centre — game name only */}
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="flex flex-col items-center"
      >
        {/* LIVE dot + label */}
        <div className="flex items-center gap-1.5 mb-0.5">
          <motion.div
            className="w-1.5 h-1.5 rounded-full bg-green-400"
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
          />
          <span
            className="text-green-400 font-bold uppercase"
            style={{ fontSize: '9px', letterSpacing: '0.2em', fontFamily: "'Outfit', sans-serif" }}
          >
            Live
          </span>
        </div>

        {/* Game name with gradient */}
        <span
          className="font-black uppercase leading-none"
          style={{
            fontFamily: "'Outfit', sans-serif",
            fontSize: '15px',
            letterSpacing: '0.22em',
            background: 'linear-gradient(90deg, #F97316 0%, #facc15 40%, #16A34A 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            filter: 'drop-shadow(0 0 8px rgba(249,115,22,0.5))',
          }}
        >
          Aviator
        </span>
      </motion.div>

      {/* Right — balance + add funds */}
      <div className="flex items-center gap-2 shrink-0">
        <WalletBadge />

        <motion.button
          onClick={() => router.push('/wallet/deposit')}
          whileTap={{ scale: 0.85 }}
          whileHover={{ scale: 1.08 }}
          className="relative w-8 h-8 flex items-center justify-center rounded-full overflow-hidden shrink-0"
          style={{
            background: 'linear-gradient(135deg, #F97316, #16A34A)',
            boxShadow: '0 0 14px rgba(249,115,22,0.5)',
          }}
        >
          {/* pulse ring */}
          <motion.div
            className="absolute inset-0 rounded-full pointer-events-none"
            animate={{ scale: [1, 1.6], opacity: [0.55, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: 'easeOut' }}
            style={{ border: '2px solid #F97316' }}
          />
          <span
            className="material-symbols-outlined text-white text-base leading-none"
            style={{ fontVariationSettings: "'wght' 700" }}
          >
            add
          </span>
        </motion.button>
      </div>
    </header>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function AviatorPage() {
  return (
    <WalletProvider>
      <UserProvider>
        <GameOutcomeProvider>
          <div
            className="game-viewport no-bounce"
            style={{ background: '#101020' }}
          >
            <AviatorHeader />
            <div className="flex-1 flex flex-col overflow-hidden">
              <AviatorGame />
            </div>
          </div>
        </GameOutcomeProvider>
      </UserProvider>
    </WalletProvider>
  )
}
