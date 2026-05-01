'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useWallet } from '@/lib/wallet-context'
import { useUser } from '@/lib/user-context'
import { useGameOutcome } from '@/lib/game-outcome-controller'
import { BetPanel } from '@/components/bet-panel'
import { GameResultPopup } from '@/components/game-result-popup'
import { toast } from 'sonner'

/* ─── Dot layout for each dice face ───────────────────────── */
function getDots(value: number): boolean[] {
  const d = Array(9).fill(false)
  if (value === 1) { d[4] = true }
  if (value === 2) { d[2] = true; d[6] = true }
  if (value === 3) { d[2] = true; d[4] = true; d[6] = true }
  if (value === 4) { d[0] = true; d[2] = true; d[6] = true; d[8] = true }
  if (value === 5) { d[0] = true; d[2] = true; d[4] = true; d[6] = true; d[8] = true }
  if (value === 6) { d[0] = true; d[2] = true; d[3] = true; d[5] = true; d[6] = true; d[8] = true }
  return d
}

/* ─── Flat DiceFace (used in picker grid) ─────────────────── */
function DiceFace({
  value, size = 'lg', dotColor = 'bg-slate-900',
}: {
  value: number; size?: 'sm' | 'lg'; dotColor?: string
}) {
  const dots   = getDots(value)
  const dotSz  = size === 'lg' ? 'w-4 h-4' : 'w-2 h-2'
  const gap    = size === 'lg' ? 'gap-3' : 'gap-1'
  const cont   = size === 'lg' ? 'w-24 h-24 p-3' : 'w-10 h-10 p-2'
  return (
    <div className={`grid grid-cols-3 grid-rows-3 ${gap} ${cont}`}>
      {dots.map((isDot, i) => (
        <div
          key={i}
          className={`rounded-full transition-all duration-300 ${dotSz} ${isDot ? dotColor + ' shadow-inner' : ''}`}
        />
      ))}
    </div>
  )
}

/* ─── 3D Dice CSS injected once ──────────────────────────── */
const DICE_CSS = `
.dice-container-3d {
  display: flex;
  height: 15rem;
  width: 15rem;
  align-items: center;
  justify-content: center;
  perspective: 600px;
  position: relative;
}

.dice-container-3d::after {
  content: "";
  width: 7em;
  height: 7em;
  background: rgba(30, 32, 34, 0.15);
  position: absolute;
  bottom: 0;
  border-radius: 50%;
  transform: rotateX(85deg) translateZ(-50px);
  filter: blur(30px);
}

.dice-3d {
  --wh: 80px;
  --diceEdgeClr: #f3f3f3;
  --faceClr: #ffffff;
  --faceBeatClr: linear-gradient(to bottom right, rgb(93, 93, 95), rgb(30, 32, 34));
  
  width: var(--wh);
  height: var(--wh);
  position: relative;
  transition: transform 0.8s cubic-bezier(0.23, 1, 0.32, 1.2);
  background: var(--diceEdgeClr);
  transform-style: preserve-3d;
}

.dice-3d.tumbling {
  transition: transform 0.4s cubic-bezier(0.23, 1, 0.32, 1.2);
}

.dice-3d .face {
  position: absolute;
  height: 100%;
  width: 100%;
  border-radius: 1rem;
  padding: 0.75rem;
  background: var(--faceClr);
  border: 2px solid var(--diceEdgeClr);
  transform-style: preserve-3d;
  display: grid;
  place-items: center;
}

.dice-3d .face span {
  --wh-dot: 0.8rem;
  width: var(--wh-dot);
  height: var(--wh-dot);
  background: var(--faceBeatClr);
  border-radius: 50%;
  box-shadow: inset 0px 0px 4px rgba(0, 0, 0, 0.3);
}

.dice-3d .face span:nth-of-type(1) { grid-area: a; }
.dice-3d .face span:nth-of-type(2) { grid-area: b; }
.dice-3d .face span:nth-of-type(3) { grid-area: c; }
.dice-3d .face span:nth-of-type(4) { grid-area: d; }
.dice-3d .face span:nth-of-type(5) { grid-area: e; }
.dice-3d .face span:nth-of-type(6) { grid-area: f; }

.dice-3d .face::before {
  content: "";
  width: 100%;
  height: 100%;
  position: absolute;
  background: var(--diceEdgeClr);
  border-radius: inherit;
  transform: translateZ(-2px) scale(1.08);
}

.dice-3d .front  { transform: translateZ(calc(var(--wh) / 2 + 1px)); grid-template-areas: ". . ." ". a ." ". . ."; }
.dice-3d .top    { transform: rotateX(90deg) translateZ(calc(var(--wh) / 2 + 1px)); grid-template-areas: "a . ." ". . ." ". . b"; }
.dice-3d .left   { transform: rotateY(-90deg) translateZ(calc(var(--wh) / 2 + 1px)); grid-template-areas: "a . ." ". b ." ". . c"; }
.dice-3d .right  { transform: rotateY(90deg) translateZ(calc(var(--wh) / 2 + 1px)); grid-template-areas: "a . b" ". . ." "c . d"; }
.dice-3d .bottom { transform: rotateX(-90deg) translateZ(calc(var(--wh) / 2 + 1px)); grid-template-areas: "a . b" ". c ." "d . e"; }
.dice-3d .back   { transform: rotateY(180deg) translateZ(calc(var(--wh) / 2 + 1px)); grid-template-areas: "a . b" "c . d" "e . f"; }

.dice-3d[data-face="1"] { transform: rotateX(-10deg) rotateY(-10deg); }
.dice-3d[data-face="2"] { transform: rotateX(-100deg) rotateZ(10deg); }
.dice-3d[data-face="3"] { transform: rotateY(80deg) rotateX(-10deg); }
.dice-3d[data-face="4"] { transform: rotateY(-80deg) rotateX(-10deg); }
.dice-3d[data-face="5"] { transform: rotateX(80deg) rotateZ(-10deg); }
.dice-3d[data-face="6"] { transform: rotateY(-190deg) rotateX(-10deg); }
`

/* ─── 3-D Dice Container ──────────────────────────────────── */
function PremiumDice({ value, isRolling }: { value: number; isRolling: boolean }) {
  return (
    <>
      <style>{DICE_CSS}</style>
      <div className="dice-container-3d">
        <div className={`dice-3d ${isRolling ? 'tumbling' : ''}`} data-face={value}>
           <div className="face front"><span></span></div>
           <div className="face top"><span></span><span></span></div>
           <div className="face left"><span></span><span></span><span></span></div>
           <div className="face right"><span></span><span></span><span></span><span></span></div>
           <div className="face bottom"><span></span><span></span><span></span><span></span><span></span></div>
           <div className="face back"><span></span><span></span><span></span><span></span><span></span><span></span></div>
        </div>
      </div>
    </>
  )
}

/* ─── Main Game ───────────────────────────────────────────── */
export function LudoDiceGame() {
  const { balance, placeBet, winBet, clearPendingBet } = useWallet()
  const { incrementGames, incrementWins, checkRegistration } = useUser()
  const { shouldWin, recordOutcome } = useGameOutcome()

  const [betAmount, setBetAmount]         = useState(10)
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([])
  const [isRolling, setIsRolling]         = useState(false)
  const [isTumbling, setIsTumbling]       = useState(false)
  const [diceValue, setDiceValue]         = useState(1)
  const [rollHistory, setRollHistory]     = useState<number[]>([6, 3, 1, 5, 2, 4])
  const [lastResult, setLastResult]       = useState<{
    type: 'win' | 'loss' | 'placed'; winAmount: number; betAmount: number
  } | null>(null)
  const [showResultPopup, setShowResultPopup] = useState(false)

  const rollingInterval = useRef<NodeJS.Timeout | null>(null)

  const adjustBet = (delta: number) => setBetAmount(prev => Math.max(10, prev + delta))

  const toggleNumber = (num: number) => {
    if (isRolling) return
    setSelectedNumbers(prev => {
      if (prev.includes(num)) return prev.filter(n => n !== num)
      if (prev.length < 3) return [...prev, num]
      return prev
    })
  }

  const getMultiplier = () => {
    if (selectedNumbers.length === 1) return 6
    if (selectedNumbers.length === 2) return 3
    if (selectedNumbers.length === 3) return 2
    return 0
  }

  const handleRoll = () => {
    if (!checkRegistration()) return
    if (selectedNumbers.length === 0) { toast.error('Pick 1–3 numbers to bet on'); return }
    if (betAmount > balance) { toast.error('Insufficient balance'); return }
    if (!placeBet(betAmount, 'Ludo Dice')) return

    incrementGames()
    setIsRolling(true) // Disable inputs immediately

    // 1. Show "Bet Placed" popup immediately
    setLastResult({ type: 'placed', winAmount: 0, betAmount })
    setShowResultPopup(true)

    // Calculate result early
    const willWin = shouldWin(betAmount, balance)
    let resultNumber: number
    if (willWin) {
      resultNumber = selectedNumbers[Math.floor(Math.random() * selectedNumbers.length)]
    } else {
      const available = [1, 2, 3, 4, 5, 6].filter(n => !selectedNumbers.includes(n))
      resultNumber = available[Math.floor(Math.random() * available.length)]
    }

    // 2. Wait 1.2s (let user see 'Bet Placed' popup), then start tumbling
    setTimeout(() => {
      setIsTumbling(true)

      // Visual tumbling effect
      rollingInterval.current = setInterval(() => {
        setDiceValue(prev => {
          let nextFace
          do { nextFace = Math.floor(Math.random() * 6) + 1 } while (nextFace === prev)
          return nextFace
        })
      }, 400)

      // 3. Stop tumbling after 1.6s
      setTimeout(() => {
        if (rollingInterval.current) clearInterval(rollingInterval.current)
        setDiceValue(resultNumber)
        setIsTumbling(false)
        setRollHistory(prev => [resultNumber, ...prev].slice(0, 8))

        const won = selectedNumbers.includes(resultNumber)
        const multiplier = getMultiplier()
        const winAmount = won ? +(betAmount * multiplier).toFixed(2) : 0

        if (won) { winBet(winAmount, 'Ludo Dice'); incrementWins() }
        recordOutcome(won)
        clearPendingBet()

        // 4. Wait 500ms to let the dice settle on the result face, then show win/loss popup
        setTimeout(() => {
          setLastResult({ type: won ? 'win' : 'loss', winAmount, betAmount })
          setShowResultPopup(true)
          setIsRolling(false) // Re-enable inputs now
          setTimeout(() => setSelectedNumbers([]), 3000)
        }, 500)

      }, 1600)
    }, 1200)
  }

  useEffect(() => {
    return () => { if (rollingInterval.current) clearInterval(rollingInterval.current) }
  }, [])

  const multiplier = getMultiplier()

  return (
    <div className="w-full flex flex-col flex-1 bg-background text-foreground">
      {/* ── Main scrollable content ────────────────────────────── */}
      <div className="px-4 pt-20" style={{ paddingBottom: 200 }}>

        {/* ── Dice Arena ──────────────────────────────────────── */}
        <div
          className="relative flex flex-col items-center bg-card border border-border shadow-sm"
          style={{
            minHeight: 260,
            overflow: 'visible',
            borderRadius: 24,
            paddingTop: 36,
            paddingBottom: 20,
            isolation: 'isolate',
          }}
        >
          {/* Ambient glow */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            style={{
              width: 220, height: 160,
              background: 'radial-gradient(ellipse, rgba(249,115,22,0.12), transparent 70%)',
              filter: 'blur(30px)',
              borderRadius: '50%',
            }}
          />

          {/* Premium Dice */}
          <div className="relative z-10">
            <PremiumDice value={diceValue} isRolling={isTumbling} />
          </div>

          {/* Multiplier badge */}
          {selectedNumbers.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute top-3 right-3 px-3 py-1.5 rounded-xl font-bold text-sm bg-primary/10 border border-primary/30 text-primary"
            >
              {multiplier}x
            </motion.div>
          )}

          {/* Live badge */}
          <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-xl flex items-center gap-1.5 bg-brand-green/10 border border-brand-green/20">
            <motion.div
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-1.5 h-1.5 rounded-full bg-brand-green"
            />
            <span className="text-[10px] font-bold text-brand-green">1,248 Playing</span>
          </div>

          {/* Rolling indicator */}
          {isRolling && (
            <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-primary/10 border border-primary/20">
              <motion.span
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ duration: 0.5, repeat: Infinity }}
                className="text-[10px] font-bold text-primary"
              >
                Rolling…
              </motion.span>
            </div>
          )}
        </div>

        {/* ── Recent Rolls ────────────────────────────────────── */}
        <div style={{ marginTop: 22 }}>
          <div className="flex items-center justify-between px-1" style={{ marginBottom: 8, marginTop: 8 }}>
            <span className="text-[9px] font-bold tracking-[3px] uppercase text-muted-foreground">
              Recent Rolls
            </span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {rollHistory.map((roll, idx) => (
              <motion.div
                key={idx}
                initial={idx === 0 ? { scale: 0 } : {}}
                animate={{ scale: 1 }}
                className={`shrink-0 w-11 h-11 rounded-xl flex items-center justify-center font-bold text-base border shadow-sm ${
                  idx === 0
                    ? 'bg-primary/10 border-primary text-primary'
                    : 'bg-card border-border text-muted-foreground'
                }`}
              >
                {roll}
              </motion.div>
            ))}
          </div>
        </div>

        {/* ── Pick Numbers ────────────────────────────────────── */}
        <div style={{ marginTop: 24 }}>
          <div className="flex items-center justify-between px-1" style={{ marginBottom: 10, marginTop: 8 }}>
            <span className="text-[9px] font-bold tracking-[3px] uppercase text-muted-foreground">
              Pick 1–3 Numbers
            </span>
            <span className={`text-[9px] font-bold ${selectedNumbers.length > 0 ? 'text-primary' : 'text-muted-foreground/50'}`}>
              {selectedNumbers.length}/3 selected
            </span>
          </div>
          {/* Dice picker grid — 12px padding inside */}
          <div
            className="grid grid-cols-6 gap-2 rounded-2xl border border-border bg-card shadow-sm"
            style={{ padding: 12 }}
          >
            {[1, 2, 3, 4, 5, 6].map(num => {
              const isSelected = selectedNumbers.includes(num)
              return (
                <motion.button
                  key={num}
                  onClick={() => toggleNumber(num)}
                  disabled={isRolling}
                  whileTap={!isRolling ? { scale: 0.88, y: 3 } : {}}
                  className={`aspect-square rounded-2xl flex items-center justify-center relative overflow-hidden transition-all disabled:opacity-50 ${
                    isSelected
                      ? 'bg-primary shadow-[0_4px_0_#92580a]'
                      : 'bg-secondary border border-border shadow-[0_3px_0_var(--border)]'
                  }`}
                >
                  <DiceFace
                    value={num}
                    size="sm"
                    dotColor={isSelected ? 'bg-primary-foreground' : 'bg-slate-800'}
                  />
                </motion.button>
              )
            })}
          </div>
        </div>

        {/* ── Payout / Multiplier Cards ───────────────────────── */}
        <div className="grid grid-cols-3 gap-2" style={{ marginTop: 20 }}>
          {[
            { label: '1 Number', mult: '6x', active: selectedNumbers.length === 1 },
            { label: '2 Numbers', mult: '3x', active: selectedNumbers.length === 2 },
            { label: '3 Numbers', mult: '2x', active: selectedNumbers.length === 3 },
          ].map(({ label, mult, active }) => (
            <div
              key={label}
              className={`rounded-2xl p-3 text-center transition-all border shadow-sm ${
                active ? 'bg-primary/10 border-primary' : 'bg-card border-border'
              }`}
            >
              <div className={`text-[9px] font-bold tracking-widest uppercase mb-1 ${active ? 'text-primary' : 'text-muted-foreground'}`}>
                {label}
              </div>
              <div className={`font-bold text-xl font-timer ${active ? 'text-foreground' : 'text-muted-foreground/60'}`}>
                {mult}
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* ── Fixed Bet Panel ─────────────────────────────────── */}
      <BetPanel
        betAmount={betAmount}
        balance={balance}
        disabled={isRolling}
        onAdjust={adjustBet}
        onSetAmount={setBetAmount}
        onAction={handleRoll}
        actionLabel={isRolling ? '🎲 Rolling…' : '🎲 Roll Dice'}
        actionDisabled={isRolling || selectedNumbers.length === 0 || betAmount > balance}
        actionColor="gold"
        quickAmounts={[10, 50, 100, 500]}
      />

      {lastResult && (
        <GameResultPopup
          isOpen={showResultPopup}
          result={lastResult.type}
          betAmount={lastResult.betAmount}
          winAmount={lastResult.winAmount}
          onClose={() => setShowResultPopup(false)}
          winningNumber={diceValue}
          selectedNumbers={selectedNumbers}
          topStyle="calc(env(safe-area-inset-top, 0px) + 76px)"
          zIndex={40}
          message={
            lastResult.type === 'win'
              ? '🎯 You guessed it!'
              : lastResult.type === 'loss'
              ? 'Better luck next time!'
              : undefined
          }
        />
      )}
    </div>
  )
}
