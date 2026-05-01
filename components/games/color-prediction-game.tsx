'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useWallet } from '@/lib/wallet-context'
import { useUser } from '@/lib/user-context'
import { useGameOutcome } from '@/lib/game-outcome-controller'
import { GameResultPopup } from '@/components/game-result-popup'
import { BetPanel } from '@/components/bet-panel'
import { toast } from 'sonner'

type ColorOption = { name: string; color: string; numbers: number[]; multiplier: number }
type TimerMode = '30s' | '1m' | '3m' | '5m'

const COLORS: ColorOption[] = [
  { name: 'Green', color: '#4CAF50', numbers: [1, 2, 3, 4], multiplier: 2 },
  { name: 'Violet', color: '#7B1FA2', numbers: [0, 5], multiplier: 4.5 },
  { name: 'Red', color: '#E53935', numbers: [6, 7, 8, 9], multiplier: 2 },
]

const TIMER_DURATIONS: Record<TimerMode, number> = { '30s': 30, '1m': 60, '3m': 180, '5m': 300 }

function getColorForNumber(num: number): ColorOption {
  return COLORS.find(c => c.numbers.includes(num)) || COLORS[0]
}

function generatePeriodId(mode: TimerMode): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const h = String(now.getHours()).padStart(2, '0')
  const min = String(now.getMinutes()).padStart(2, '0')
  const s = String(now.getSeconds()).padStart(2, '0')
  return `${y}${m}${d}${h}${min}${s}`
}

// Number ball component
function NumberBall({ num, size = 'md' }: { num: number; size?: 'sm' | 'md' | 'lg' }) {
  const c = getColorForNumber(num)
  const sizes = { sm: 'w-7 h-7 text-[10px]', md: 'w-10 h-10 text-sm', lg: 'w-20 h-20 text-4xl' }
  return (
    <div
      className={`${sizes[size]} rounded-full flex items-center justify-center font-bold text-white relative overflow-hidden`}
      style={{
        background: `radial-gradient(circle at 35% 35%, ${c.color}ee, ${c.color})`,
        boxShadow: `0 0 12px ${c.color}88, inset 0 -2px 6px rgba(0,0,0,0.4)`,
      }}
    >
      <div className="absolute top-[12%] left-[18%] w-[32%] h-[22%] bg-white/35 rounded-full blur-[2px]" />
      <span className="relative z-10 drop-shadow-md">{num}</span>
    </div>
  )
}

export function ColorPredictionGame() {
  const { balance, placeBet, winBet, clearPendingBet } = useWallet()
  const { incrementGames, incrementWins, checkRegistration } = useUser()
  const { shouldWin, recordOutcome } = useGameOutcome()

  const [timerMode, setTimerMode] = useState<TimerMode>('30s')
  const [timer, setTimer] = useState(TIMER_DURATIONS['30s'])
  const [periodId, setPeriodId] = useState(generatePeriodId('30s'))
  const [betAmount, setBetAmount] = useState(10)
  const [selectedColor, setSelectedColor] = useState<string | null>(null)
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([])
  const [selectedSize, setSelectedSize] = useState<'big' | 'small' | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [hasBet, setHasBet] = useState(false)
  const [resultHistory, setResultHistory] = useState<number[]>([3, 9, 2, 2, 3])
  const [showResultPopup, setShowResultPopup] = useState(false)
  const [lastResult, setLastResult] = useState<{ type: 'win' | 'loss' | 'placed'; winAmount: number; betAmount: number } | null>(null)
  const [showReveal, setShowReveal] = useState(false)
  const [resultNumber, setResultNumber] = useState<number | null>(null)

  const isBettingOpen = timer > 3 && !isProcessing

  const switchMode = (mode: TimerMode) => {
    if (hasBet) return
    setTimerMode(mode)
    setTimer(TIMER_DURATIONS[mode])
    setPeriodId(generatePeriodId(mode))
  }

  const processRound = useCallback(() => {
    setIsProcessing(true)
    const willWin = hasBet ? shouldWin(betAmount, balance) : false
    let winNum: number

    if (hasBet && willWin) {
      if (selectedColor) {
        const colorObj = COLORS.find(c => c.name === selectedColor)!
        winNum = colorObj.numbers[Math.floor(Math.random() * colorObj.numbers.length)]
      } else if (selectedNumbers.length > 0) {
        winNum = selectedNumbers[Math.floor(Math.random() * selectedNumbers.length)]
      } else if (selectedSize) {
        const nums = selectedSize === 'big' ? [5, 6, 7, 8, 9] : [0, 1, 2, 3, 4]
        winNum = nums[Math.floor(Math.random() * nums.length)]
      } else {
        winNum = Math.floor(Math.random() * 10)
      }
    } else if (hasBet && !willWin) {
      let excludeNums: number[] = []
      if (selectedColor) excludeNums = COLORS.find(c => c.name === selectedColor)!.numbers
      else if (selectedNumbers.length > 0) excludeNums = selectedNumbers
      else if (selectedSize) excludeNums = selectedSize === 'big' ? [5, 6, 7, 8, 9] : [0, 1, 2, 3, 4]
      const available = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => !excludeNums.includes(n))
      winNum = available[Math.floor(Math.random() * available.length)]
    } else {
      winNum = Math.floor(Math.random() * 10)
    }

    setShowReveal(true)
    setTimeout(() => {
      setResultNumber(winNum)
      setResultHistory(prev => [winNum, ...prev].slice(0, 20))

      if (hasBet) {
        const winColor = getColorForNumber(winNum)
        let won = false, multiplier = 0
        if (selectedColor && selectedColor === winColor.name) { won = true; multiplier = winColor.multiplier }
        if (selectedNumbers.includes(winNum)) { won = true; multiplier = 9 }
        if (selectedSize === 'big' && winNum >= 5) { won = true; multiplier = 2 }
        if (selectedSize === 'small' && winNum < 5) { won = true; multiplier = 2 }

        const winAmount = won ? +(betAmount * multiplier).toFixed(2) : 0
        if (won) { winBet(winAmount, 'Color Prediction'); incrementWins() }
        recordOutcome(won); clearPendingBet()
        setLastResult({ type: won ? 'win' : 'loss', winAmount, betAmount })

        setShowResultPopup(true)
      }

      setTimeout(() => {
        setShowReveal(false); setResultNumber(null); setHasBet(false)
        setSelectedColor(null); setSelectedNumbers([]); setSelectedSize(null)
        setIsProcessing(false); setPeriodId(generatePeriodId(timerMode))
      }, 2500)
    }, 2000)
  }, [hasBet, selectedColor, selectedNumbers, selectedSize, betAmount, balance, shouldWin, winBet, incrementWins, recordOutcome, clearPendingBet, timerMode])

  useEffect(() => {
    if (isProcessing) return
    const interval = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) { processRound(); return TIMER_DURATIONS[timerMode] }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [isProcessing, timerMode, processRound])

  const selectColor = (name: string) => {
    if (!isBettingOpen || hasBet) return
    setSelectedColor(name === selectedColor ? null : name)
    setSelectedNumbers([]); setSelectedSize(null)
  }

  const toggleNumber = (num: number) => {
    if (!isBettingOpen || hasBet) return
    setSelectedColor(null); setSelectedSize(null)
    setSelectedNumbers(prev => {
      if (prev.includes(num)) return prev.filter(n => n !== num)
      if (prev.length >= 2) { toast.error('Max 2 numbers'); return prev }
      return [...prev, num]
    })
  }

  const selectSize = (size: 'big' | 'small') => {
    if (!isBettingOpen || hasBet) return
    setSelectedSize(size === selectedSize ? null : size)
    setSelectedColor(null); setSelectedNumbers([])
  }

  const handlePlaceBet = () => {
    if (!checkRegistration()) return
    if (!selectedColor && selectedNumbers.length === 0 && !selectedSize) {
      toast.error('Select something to bet on'); return
    }
    if (!isBettingOpen) { toast.error('Betting closed'); return }
    if (betAmount > balance) { toast.error('Insufficient balance'); return }
    if (!placeBet(betAmount, 'Color Prediction')) return
    incrementGames(); setHasBet(true)
    
    setLastResult({ type: 'placed', betAmount, winAmount: 0 })
    setShowResultPopup(true)
    setTimeout(() => setShowResultPopup(false), 2000)
  }

  const minutes = Math.floor(timer / 60)
  const seconds = timer % 60

  return (
    <div className="w-full flex flex-col flex-1 bg-background text-foreground">

      {/* ── Timer Mode Tabs ─────────────────────────────── */}
      <div className="mx-3 mt-3 rounded-2xl p-1.5 flex gap-1 bg-card border border-border shadow-sm">
        {(['30s', '1m', '3m', '5m'] as TimerMode[]).map(mode => (
          <motion.button
            key={mode}
            whileTap={{ scale: 0.92 }}
            onClick={() => switchMode(mode)}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold tracking-wider uppercase transition-all ${
              timerMode === mode
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-secondary'
            }`}
          >
            {mode === '30s' ? '30S' : mode === '1m' ? '1 MIN' : mode === '3m' ? '3 MIN' : '5 MIN'}
          </motion.button>
        ))}
      </div>

      {/* ── Period + Timer ───────────────────────────────── */}
      <div className="mx-3 mt-3 rounded-2xl overflow-hidden bg-card border border-border shadow-sm">
        <div className="flex items-center justify-between px-4 py-3">
          {/* Left: history balls */}
          <div>
            <div className="text-[9px] font-bold tracking-[3px] uppercase mb-2 text-muted-foreground">Recent</div>
            <div className="flex gap-1.5">
              {resultHistory.slice(0, 5).map((num, i) => (
                <motion.div key={i} initial={i === 0 ? { scale: 0 } : {}} animate={{ scale: 1 }}>
                  <NumberBall num={num} size="sm" />
                </motion.div>
              ))}
            </div>
            <div className="text-[9px] font-mono mt-2 text-muted-foreground/70">{periodId}</div>
          </div>

          {/* Right: countdown */}
          <div className="flex flex-col items-end">
            <div className="text-[9px] font-bold tracking-[2px] uppercase mb-1.5 text-muted-foreground">Time Left</div>
            <div className="flex items-center gap-1">
              {String(Math.floor(timer / 60)).padStart(2, '0').split('').map((d, i) => (
                <div key={`m${i}`} className="w-8 h-9 rounded-lg flex items-center justify-center font-bold text-xl bg-secondary text-foreground font-timer border border-border">
                  {d}
                </div>
              ))}
              <span className="font-bold text-xl mx-0.5 text-muted-foreground">:</span>
              {String(timer % 60).padStart(2, '0').split('').map((d, i) => (
                <motion.div key={`s${i}`}
                  animate={timer <= 5 ? { scale: [1, 1.15, 1] } : {}}
                  transition={{ duration: 1, repeat: Infinity }}
                  className={`w-8 h-9 rounded-lg flex items-center justify-center font-bold text-xl font-timer border ${
                    timer <= 5 ? 'bg-destructive/10 text-destructive border-destructive/30' : 'bg-secondary text-foreground border-border'
                  }`}>
                  {d}
                </motion.div>
              ))}
            </div>
            {!isBettingOpen && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="mt-1.5 text-[9px] font-bold tracking-widest uppercase text-destructive">
                Betting Closed
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* ── Result Reveal Overlay ────────────────────────── */}
      <AnimatePresence>
        {showReveal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-sm">
            {resultNumber === null ? (
              <div className="flex flex-col items-center gap-4">
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }}
                  className="w-16 h-16 rounded-full border-[3px] border-transparent border-t-primary border-r-primary/30" />
                <div className="text-sm font-bold tracking-widest uppercase text-muted-foreground">Drawing…</div>
              </div>
            ) : (
              <motion.div initial={{ scale: 0, rotate: -20 }} animate={{ scale: [0, 1.4, 1], rotate: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="flex flex-col items-center gap-4">
                <NumberBall num={resultNumber} size="lg" />
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
                  className="font-bold text-2xl tracking-widest font-heading" style={{ color: getColorForNumber(resultNumber).color, letterSpacing: 6 }}>
                  {getColorForNumber(resultNumber).name}
                </motion.div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Color Buttons ────────────────────────────────── */}
      <div className="mx-3 mt-2">
        <div className="text-[8px] font-bold tracking-[2px] uppercase mb-1 px-1 text-muted-foreground">Pick Color · 2x payout</div>
        <div className="grid grid-cols-3 gap-2">
          {COLORS.map(color => {
            const isSelected = selectedColor === color.name
            return (
              <motion.button key={color.name}
                whileTap={{ scale: 0.93 }}
                onClick={() => selectColor(color.name)}
                disabled={!isBettingOpen || hasBet}
                className={`py-3 rounded-xl flex flex-col items-center gap-0.5 font-bold text-xs transition-all disabled:opacity-40 border shadow-sm ${
                  isSelected ? 'text-white' : 'bg-card text-foreground'
                }`}
                style={{
                  background: isSelected ? color.color : undefined,
                  borderColor: isSelected ? color.color : 'var(--border)',
                }}>
                <div className="text-lg font-bold font-heading" style={{ letterSpacing: 1 }}>
                  {color.name === 'Violet' ? '0,5' : color.name === 'Green' ? '1-4' : '6-9'}
                </div>
                <div className="text-[9px] font-bold tracking-widest" style={{ letterSpacing: 1, opacity: 0.8 }}>
                  {color.name.toUpperCase()}
                </div>
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* ── Number Grid ──────────────────────────────────── */}
      <div className="mx-3 mt-2">
        <div className="text-[8px] font-bold tracking-[2px] uppercase mb-1 px-1 text-muted-foreground">Pick Number · 9x payout</div>
        <div className="grid grid-cols-5 gap-1.5">
          {[0,1,2,3,4,5,6,7,8,9].map(num => {
            const c = getColorForNumber(num)
            const isSelected = selectedNumbers.includes(num)
            return (
              <motion.button key={num}
                whileTap={{ scale: 0.88 }}
                onClick={() => toggleNumber(num)}
                disabled={!isBettingOpen || hasBet}
                className={`aspect-square rounded-xl flex items-center justify-center relative overflow-hidden disabled:opacity-40 transition-all border shadow-sm ${
                  isSelected ? 'bg-primary/10 border-primary' : 'bg-card border-border'
                }`}>
                <NumberBall num={num} size="sm" />
                <div className="absolute bottom-0 right-0.5 text-[6px] font-bold text-muted-foreground">×9</div>
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* ── Big / Small ──────────────────────────────────── */}
      <div className="mx-3 mt-2 grid grid-cols-3 gap-1.5">
        <motion.button whileTap={{ scale: 0.92 }}
          onClick={() => { if (!isBettingOpen || hasBet) return; toggleNumber(Math.floor(Math.random() * 10)) }}
          disabled={!isBettingOpen || hasBet}
          className="py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-wider disabled:opacity-40 bg-card border border-border text-foreground shadow-sm">
          🎲 Rand
        </motion.button>
        {(['big', 'small'] as const).map(size => (
          <motion.button key={size} whileTap={{ scale: 0.92 }}
            onClick={() => selectSize(size)}
            disabled={!isBettingOpen || hasBet}
            className={`py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-wider disabled:opacity-40 transition-all shadow-sm ${
              selectedSize === size
                ? 'bg-primary text-primary-foreground border border-primary'
                : 'bg-card text-foreground border border-border'
            }`}>
            {size === 'big' ? '⬆ Big' : '⬇ Small'}
          </motion.button>
        ))}
      </div>

      {/* ── Recent History strip ─────────────────────────── */}
      <div className="mx-3 mt-3 rounded-xl overflow-hidden bg-card border border-border shadow-sm">
        <div className="px-3 py-1.5 flex items-center justify-between">
          <span className="text-[8px] font-bold tracking-[1px] uppercase text-muted-foreground">History</span>
          <span className="text-[7px] text-muted-foreground/70">{resultHistory.length} rds</span>
        </div>
        <div className="px-2 pb-2 flex gap-1 flex-wrap">
          {resultHistory.slice(0, 10).map((num, idx) => (
            <motion.div key={idx} initial={idx === 0 ? { scale: 0 } : {}} animate={{ scale: 1 }}
              className={idx === 0 ? 'ring-1 ring-primary/60 rounded-full' : ''}>
              <NumberBall num={num} size="sm" />
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── Shared Bet Panel ─────────────────────────────── */}
      <BetPanel
        betAmount={betAmount}
        balance={balance}
        disabled={hasBet}
        onAdjust={delta => setBetAmount(p => Math.max(10, p + delta))}
        onSetAmount={setBetAmount}
        onAction={handlePlaceBet}
        actionLabel={!isBettingOpen ? '🔒 Betting Closed' : hasBet ? '✓ Bet Placed' : 'Place Bet'}
        actionDisabled={hasBet || (!selectedColor && selectedNumbers.length === 0 && !selectedSize) || !isBettingOpen || betAmount > balance}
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
        />
      )}
    </div>
  )
}
