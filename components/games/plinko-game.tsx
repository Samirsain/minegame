'use client'

import { useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useWallet } from '@/lib/wallet-context'
import { useUser } from '@/lib/user-context'
import { useGameOutcome } from '@/lib/game-outcome-controller'
import { GameResultPopup } from '@/components/game-result-popup'
import { toast } from 'sonner'

// ─── Multiplier tables ───────────────────────────────────────────
const MULTS = {
  8:  { low: [5.6,2.1,1.1,1.0,0.5,1.0,1.1,2.1,5.6], medium: [13,3,1.3,0.7,0.4,0.7,1.3,3,13], high: [29,4,1.5,0.3,0.2,0.3,1.5,4,29] },
  12: { low: [8.9,3,1.6,1.4,1.1,1.0,0.5,1.0,1.1,1.4,1.6,3,8.9], medium: [33,11,4,2,1.1,0.6,0.3,0.6,1.1,2,4,11,33], high: [170,24,8.1,2,0.7,0.2,0.2,0.2,0.7,2,8.1,24,170] },
  16: { low: [16,9,2,1.4,1.4,1.2,1.1,1.0,0.5,1.0,1.1,1.2,1.4,1.4,2,9,16], medium: [110,41,10,5,3,1.5,1,0.5,0.3,0.5,1,1.5,3,5,10,41,110], high: [1000,130,26,9,4,2,0.2,0.2,0.2,0.2,0.2,2,4,9,26,130,1000] },
} as const

type RowsType = 8 | 12 | 16
type RiskType = 'low' | 'medium' | 'high'

// ─── Slot colour matching the reference (yellow→orange→green→purple) ──
function slotStyle(m: number, active: boolean): React.CSSProperties {
  let bg: string, shadow: string
  if (m >= 10)  { bg = 'linear-gradient(180deg,#f59e0b,#d97706)'; shadow = '#f59e0b' }
  else if (m >= 3)  { bg = 'linear-gradient(180deg,#f97316,#ea580c)'; shadow = '#f97316' }
  else if (m >= 1.5){ bg = 'linear-gradient(180deg,#84cc16,#4d7c0f)'; shadow = '#84cc16' }
  else if (m >= 1.0){ bg = 'linear-gradient(180deg,#22c55e,#15803d)'; shadow = '#22c55e' }
  else if (m >= 0.5){ bg = 'linear-gradient(180deg,#6366f1,#4338ca)'; shadow = '#6366f1' }
  else              { bg = 'linear-gradient(180deg,#7c3aed,#5b21b6)'; shadow = '#7c3aed' }
  return {
    background: bg,
    boxShadow: active ? `0 0 14px ${shadow}` : `0 2px 4px rgba(0,0,0,0.4)`,
    border: active ? `1px solid ${shadow}80` : '1px solid rgba(255,255,255,0.08)',
    transform: active ? 'translateY(-4px) scaleY(1.12)' : 'none',
    transition: 'all 0.25s ease',
  }
}

function fmt(m: number) { return m >= 1000 ? '1k×' : `×${m}` }

// ─── Board geometry ──────────────────────────────────────────────
const BW   = 270   // balanced board width for mobile padding
const PTOP = 20    // padding top
const BALL_R = 5
const PEG_R  = 3.5

function getPeg(row: number, col: number, rows: number) {
  const gX = Math.min(22, (BW - 20) / rows)
  const gY = Math.min(22, 220 / rows)
  const n  = row + 3
  const sX = (BW - (n - 1) * gX) / 2
  return { x: sX + col * gX, y: PTOP + row * gY, gX, gY }
}

type Ball = { id: string; keyframes: { x: number; y: number }[]; slotIndex: number; bet: number; multiplier: number }

function buildPath(rows: RowsType, risk: RiskType, willWin: boolean) {
  const mults = MULTS[rows][risk]
  for (let att = 0; att < 50; att++) {
    const dirs: number[] = []
    let pos = 0
    for (let r = 0; r < rows; r++) { const d = Math.random() < 0.5 ? 0 : 1; dirs.push(d); pos += d }
    const mult = mults[pos]
    if ((mult > 1) === willWin || att === 49) {
      const { gX, gY } = getPeg(0, 0, rows)
      const kf: { x: number; y: number }[] = []
      kf.push({ x: getPeg(0, 1, rows).x, y: 2 })
      let col = 0
      for (let r = 0; r < rows; r++) {
        if (dirs[r] === 1) col++
        const p = getPeg(r, col + 1, rows)
        kf.push({ x: p.x + (Math.random() - 0.5) * gX * 0.22, y: p.y + PEG_R + BALL_R })
      }
      const sw = (BW - 12) / mults.length
      kf.push({ x: 6 + pos * sw + sw / 2, y: PTOP + rows * gY + 16 })
      return { keyframes: kf, slotIndex: pos, mult }
    }
  }
  return { keyframes: [], slotIndex: 0, mult: 1 }
}

// ─── Component ───────────────────────────────────────────────────
export function PlinkoGame() {
  const { balance, placeBet, winBet } = useWallet()
  const { incrementGames, incrementWins, checkRegistration } = useUser()
  const { shouldWin, recordOutcome } = useGameOutcome()

  const [betAmount,  setBetAmount]  = useState(10)
  const [rows,       setRows]       = useState<RowsType>(12)
  const [risk,       setRisk]       = useState<RiskType>('medium')
  const [activeBalls, setActiveBalls] = useState<Ball[]>([])
  const [lastResult, setLastResult]   = useState<{ type: 'win'|'loss'; winAmount: number; betAmount: number; multiplier: number } | null>(null)
  const [showPopup,  setShowPopup]    = useState(false)
  const [hitSlot,    setHitSlot]      = useState<number | null>(null)

  // Bet Placed popup state
  const [showPlacedPopup, setShowPlacedPopup] = useState(false)
  const [placedBetAmount, setPlacedBetAmount] = useState(0)

  // ✅ Guard: prevent onAnimationComplete firing multiple times per ball
  const landed = useRef<Set<string>>(new Set())

  const handleDrop = () => {
    if (!checkRegistration()) return
    if (betAmount > balance) { toast.error('Insufficient balance'); return }
    if (!placeBet(betAmount, 'Plinko')) return
    incrementGames()

    // 1️⃣ Show "Bet Placed" popup immediately
    setPlacedBetAmount(betAmount)
    setShowPlacedPopup(true)

    const willWin = shouldWin(betAmount, balance)
    const path    = buildPath(rows, risk, willWin)
    if (!path.keyframes.length) return
    const ball: Ball = {
      id: 'b-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
      keyframes: path.keyframes, slotIndex: path.slotIndex,
      bet: betAmount, multiplier: path.mult,
    }
    setActiveBalls(prev => [...prev, ball])
  }

  const handleLand = useCallback((ball: Ball) => {
    if (landed.current.has(ball.id)) return
    landed.current.add(ball.id)
    setHitSlot(ball.slotIndex)

    // Close placed popup if still showing
    setShowPlacedPopup(false)

    const won = ball.multiplier > 1
    const winAmount = +(ball.bet * ball.multiplier).toFixed(2)
    if (winAmount > 0) winBet(winAmount, 'Plinko')
    if (won) incrementWins()
    recordOutcome(won)

    // 2️⃣ Show Win/Loss popup after short delay (let placed popup dismiss)
    setTimeout(() => {
      setLastResult({ type: won ? 'win' : 'loss', winAmount, betAmount: ball.bet, multiplier: ball.multiplier })
      setShowPopup(true)
    }, 300)

    setTimeout(() => {
      setActiveBalls(prev => prev.filter(b => b.id !== ball.id))
      setHitSlot(null)
      // Delay removal from the ref so the exit animation doesn't re-trigger handleLand
      setTimeout(() => {
        landed.current.delete(ball.id)
      }, 2000)
    }, 1400)
  }, [winBet, incrementWins, recordOutcome])

  // Build peg nodes
  const pegNodes: React.ReactNode[] = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < r + 3; c++) {
      const p = getPeg(r, c, rows)
      pegNodes.push(
        <div key={`${r}-${c}`} className="absolute rounded-full" style={{
          width: PEG_R * 2, height: PEG_R * 2,
          left: p.x - PEG_R, top: p.y - PEG_R,
          background: 'radial-gradient(circle at 35% 35%, #fff, #cbd5e1)',
          boxShadow: '0 0 5px rgba(255,255,255,0.5)',
        }} />
      )
    }
  }

  const mults   = MULTS[rows][risk]
  const { gY }  = getPeg(0, 0, rows)
  const boardH  = PTOP + rows * gY + 46

  return (
    <div className="flex flex-col flex-1 overflow-hidden" style={{ color: '#fff' }}>

      {/* ── Board ──────────────────────────────────────────────── */}
      <div className="flex items-center justify-center px-1 gap-2 flex-1 w-full max-w-full overflow-hidden">

        {/* Lines selector — left side */}
        <div className="flex flex-col gap-0.5 shrink-0">
          <div className="text-[8px] font-bold text-white/40 uppercase tracking-widest mb-1 text-center">Lines</div>
          {([8, 12, 16] as RowsType[]).map(r => (
            <motion.button
              key={r}
              whileTap={{ scale: 0.88 }}
              onClick={() => setRows(r)}
              className="w-8 h-6 rounded-md text-[10px] font-bold transition-all"
              style={{
                background: rows === r ? 'linear-gradient(135deg,#f97316,#fbbf24)' : 'rgba(255,255,255,0.07)',
                color: rows === r ? '#fff' : 'rgba(255,255,255,0.45)',
                border: rows === r ? '1px solid rgba(251,191,36,0.5)' : '1px solid rgba(255,255,255,0.08)',
                boxShadow: rows === r ? '0 0 10px rgba(249,115,22,0.4)' : 'none',
                fontFamily: "'Outfit', sans-serif",
              }}
            >
              {r}
            </motion.button>
          ))}
        </div>

        {/* Board canvas */}
        <div
          className="relative shrink-0"
          style={{
            width: BW, height: boardH,
          }}
        >
          {/* top drop glow */}
          <motion.div
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.6, repeat: Infinity }}
            className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full pointer-events-none"
            style={{ background: '#ff1dae', boxShadow: '0 0 12px 4px rgba(255,29,174,0.7)', top: 4 }}
          />

          {pegNodes}

          {/* Balls */}
          <AnimatePresence>
            {activeBalls.map(ball => (
              <motion.div
                key={ball.id}
                className="absolute z-20 rounded-full"
                style={{
                  width: BALL_R * 2, height: BALL_R * 2,
                  background: 'radial-gradient(circle at 35% 35%, #ff79c6, #ff1dae)',
                  boxShadow: '0 0 12px 4px rgba(255,29,174,0.75), inset 0 -2px 3px rgba(0,0,0,0.3)',
                }}
                initial={{ left: ball.keyframes[0].x - BALL_R, top: ball.keyframes[0].y - BALL_R, scale: 0 }}
                animate={{
                  left:  ball.keyframes.map(k => k.x - BALL_R),
                  top:   ball.keyframes.map(k => k.y - BALL_R),
                  scale: 1,
                }}
                transition={{
                  duration: 1.6 + rows * 0.07,
                  times: ball.keyframes.map((_, i) => i / (ball.keyframes.length - 1)),
                  ease: 'easeIn',
                }}
                onAnimationComplete={() => handleLand(ball)}
                exit={{ scale: 0, opacity: 0, transition: { duration: 0.2 } }}
              />
            ))}
          </AnimatePresence>

          {/* Multiplier slots */}
          <div className="absolute left-[4px] right-[4px] flex gap-[2px]" style={{ top: boardH - 34 }}>
            {mults.map((m, i) => (
              <div
                key={i}
                className="flex-1 rounded-md flex items-center justify-center font-bold overflow-hidden"
                style={{ ...slotStyle(m, hitSlot === i), height: hitSlot === i ? 30 : 26, fontSize: 6.5, color: '#fff' }}
              >
                <span style={{ zIndex: 2, fontFamily: "'Outfit', sans-serif", fontWeight: 800 }}>{fmt(m)}</span>
                {hitSlot === i && <div className="absolute inset-0 bg-white/15" />}
              </div>
            ))}
          </div>
        </div>

        {/* Spacer right */}
        <div className="w-8 shrink-0" />
      </div>

      {/* ── Controls ────────────────────────────────────────────── */}

      <div
        className="shrink-0 px-4 pt-3 pb-[max(14px,env(safe-area-inset-bottom))]"
        style={{
          background: 'rgba(10,10,40,0.85)',
          borderTop: '1px solid rgba(255,255,255,0.08)',
          backdropFilter: 'blur(16px)',
        }}
      >
        {/* Row 1: Risk | PLAY | Bet Mode */}
        <div className="flex items-center gap-3 mb-3">

          {/* Risk level */}
          <div className="flex-1 flex flex-col gap-1">
            <div className="text-[9px] font-bold tracking-[2px] uppercase text-white/40 text-center mb-0.5">Risk Level</div>
            {(['high','medium','low'] as RiskType[]).map(r => (
              <motion.button
                key={r}
                whileTap={{ scale: 0.9 }}
                onClick={() => setRisk(r)}
                className="w-full py-1 rounded-lg text-[10px] font-bold capitalize transition-all flex items-center gap-1.5 px-2"
                style={{
                  background: risk === r ? 'rgba(249,115,22,0.2)' : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${risk === r ? 'rgba(249,115,22,0.5)' : 'rgba(255,255,255,0.08)'}`,
                  color: risk === r ? '#fb923c' : 'rgba(255,255,255,0.4)',
                  fontFamily: "'Outfit', sans-serif",
                }}
              >
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: risk === r ? '#fb923c' : 'rgba(255,255,255,0.2)' }} />
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </motion.button>
            ))}
          </div>

          {/* PLAY button */}
          <motion.button
            whileTap={{ scale: 0.93 }}
            whileHover={{ scale: 1.04 }}
            onClick={handleDrop}
            disabled={betAmount > balance}
            className="shrink-0 w-16 h-16 rounded-full flex flex-col items-center justify-center disabled:opacity-40"
            style={{
              background: 'radial-gradient(circle at 35% 30%, #fde68a, #f59e0b 50%, #d97706)',
              boxShadow: '0 0 20px rgba(245,158,11,0.5), 0 4px 14px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.3)',
              border: '2px solid rgba(251,191,36,0.6)',
            }}
          >
            <span className="font-black text-sm tracking-widest text-amber-900" style={{ fontFamily: "'Outfit', sans-serif" }}>PLAY</span>
          </motion.button>

          {/* Bet Mode */}
          <div className="flex-1 flex flex-col gap-1">
            <div className="text-[9px] font-bold tracking-[2px] uppercase text-white/40 text-center mb-0.5">Bet Mode</div>
            {(['Manual','Auto'] as const).map(m => (
              <div
                key={m}
                className="w-full py-1 rounded-lg text-[10px] font-bold flex items-center gap-1.5 px-2"
                style={{
                  background: m === 'Manual' ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${m === 'Manual' ? 'rgba(99,102,241,0.45)' : 'rgba(255,255,255,0.08)'}`,
                  color: m === 'Manual' ? '#818cf8' : 'rgba(255,255,255,0.35)',
                  fontFamily: "'Outfit', sans-serif",
                }}
              >
                <span className="w-4 h-4 rounded flex items-center justify-center text-[8px] font-black shrink-0"
                  style={{ background: m === 'Manual' ? '#6366f1' : 'rgba(255,255,255,0.1)', color: '#fff' }}>
                  {m[0]}
                </span>
                {m}
              </div>
            ))}
          </div>
        </div>

        {/* Row 2: Bet amount controls */}
        <div className="flex items-center gap-2">
          <motion.button whileTap={{ scale: 0.85 }} onClick={() => setBetAmount(10)}
            className="px-3 py-2 rounded-xl text-[10px] font-bold text-white/40"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', fontFamily: "'Outfit', sans-serif" }}>
            Min
          </motion.button>
          <motion.button whileTap={{ scale: 0.85 }} onClick={() => setBetAmount(p => Math.max(10, Math.floor(p / 2)))}
            className="w-8 h-8 rounded-xl font-bold text-base text-white/50 flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}>
            −
          </motion.button>

          <div className="flex-1 text-center">
            <div className="font-black text-base text-white" style={{ fontFamily: "'Outfit', sans-serif" }}>
              Bet ₹{betAmount}
            </div>
            <div className="text-[10px] text-white/35 font-medium mt-0.5" style={{ fontFamily: "'Outfit', sans-serif" }}>
              BALANCE ₹{balance.toFixed(2)}
            </div>
          </div>

          <motion.button whileTap={{ scale: 0.85 }} onClick={() => setBetAmount(p => p * 2)}
            className="w-8 h-8 rounded-xl font-bold text-base text-white/50 flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}>
            +
          </motion.button>
          <motion.button whileTap={{ scale: 0.85 }} onClick={() => setBetAmount(Math.floor(balance))}
            className="px-3 py-2 rounded-xl text-[10px] font-bold text-white/40"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', fontFamily: "'Outfit', sans-serif" }}>
            Max
          </motion.button>
        </div>
      </div>

      {/* Bet Placed Popup */}
      <GameResultPopup
        isOpen={showPlacedPopup}
        result="placed"
        betAmount={placedBetAmount}
        onClose={() => setShowPlacedPopup(false)}
        message="🎯 Bet Placed — Ball Dropping!"
      />

      {/* Win/Loss Popup */}
      {lastResult && (
        <GameResultPopup
          isOpen={showPopup}
          result={lastResult.type}
          betAmount={lastResult.betAmount}
          winAmount={lastResult.winAmount}
          onClose={() => setShowPopup(false)}
          message={
            lastResult.type === 'win'
              ? `🎉 You won ${lastResult.multiplier}×!`
              : `💔 ${lastResult.multiplier}× — Better luck!`
          }
        />
      )}
    </div>
  )
}
