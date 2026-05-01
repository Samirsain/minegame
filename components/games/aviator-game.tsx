'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useWallet } from '@/lib/wallet-context'
import { useUser } from '@/lib/user-context'
import { useGameOutcome } from '@/lib/game-outcome-controller'
import { toast } from 'sonner'
import { GameResultPopup } from '@/components/game-result-popup'

type GameState = 'waiting' | 'flying' | 'crashed'

// Guide §8 Color Coding:
// 1.00x–1.99x → Orange | 2.00x–4.99x → Green | 5.00x–9.99x → Blue | 10x+ → Purple
function getMultiplierColor(m: number): string {
  if (m >= 10) return '#9C27B0'   // Purple
  if (m >= 5)  return '#1565C0'   // Blue
  if (m >= 2)  return '#2E7D32'   // Green
  return '#E65100'                // Orange
}

function BetPanel({
  panelId, gameState, multiplier, balance, onPlaceBet, onCashOut,
  betAmount, setBetAmount, hasBet, hasCashedOut,
}: {
  panelId: number; gameState: GameState; multiplier: number; balance: number
  onPlaceBet: () => void; onCashOut: () => void
  betAmount: number; setBetAmount: (v: number) => void
  hasBet: boolean; hasCashedOut: boolean
}) {
  const [mode, setMode] = useState<'bet' | 'auto'>('bet')

  return (
    <div className="rounded-xl overflow-hidden border border-border bg-card shadow-sm">
      {/* Bet / Auto toggle */}
      <div className="flex border-b border-border">
        <button onClick={() => setMode('bet')}
          className={`flex-1 py-2 text-xs font-bold transition-all ${mode === 'bet' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:bg-muted'}`}>
          Bet
        </button>
        <button onClick={() => setMode('auto')}
          className={`flex-1 py-2 text-xs font-bold transition-all ${mode === 'auto' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:bg-muted'}`}>
          Auto
        </button>
      </div>

      <div className="p-3 flex gap-2">
        {/* Left: Amount controls */}
        <div className="flex flex-col gap-1.5 w-[130px]">
          {/* Amount with +/- */}
          <div className="flex items-center gap-1 bg-secondary rounded-lg px-2 py-1.5 border border-border">
            <button onClick={() => setBetAmount(Math.max(10, betAmount - 10))} disabled={hasBet}
              className="w-7 h-7 rounded-md bg-background text-foreground border border-border flex items-center justify-center text-lg font-bold hover:bg-muted disabled:opacity-30">−</button>
            <span className="flex-1 text-center text-foreground font-bold text-sm font-heading">{betAmount.toFixed(2)}</span>
            <button onClick={() => setBetAmount(betAmount + 10)} disabled={hasBet}
              className="w-7 h-7 rounded-md bg-background text-foreground border border-border flex items-center justify-center text-lg font-bold hover:bg-muted disabled:opacity-30">+</button>
          </div>
          {/* Quick amounts */}
          <div className="grid grid-cols-2 gap-1">
            {[10, 100, 500, 1000].map(amt => (
              <button key={amt} onClick={() => setBetAmount(amt)} disabled={hasBet}
                className={`py-1 rounded-md text-[10px] font-bold transition-all border ${
                  betAmount === amt ? 'bg-primary text-primary-foreground border-primary' : 'bg-secondary text-foreground border-border hover:bg-muted'
                } disabled:opacity-30`}>{amt.toLocaleString()}</button>
            ))}
          </div>
        </div>

        {/* Right: BET / CASHOUT button */}
        <div className="flex-1">
          {gameState === 'waiting' && (
            <motion.button whileTap={!hasBet ? { scale: 0.97 } : {}} onClick={onPlaceBet}
              disabled={hasBet || betAmount > balance}
              className={`w-full h-full rounded-xl font-bold text-lg uppercase flex flex-col items-center justify-center transition-all ${
                hasBet
                  ? 'bg-[#B71C1C] text-white cursor-default'
                  : 'bg-gradient-to-b from-[#43A047] to-[#2E7D32] text-white shadow-[0_4px_0_#1B5E20] active:shadow-[0_2px_0_#1B5E20] active:translate-y-[2px]'
              }`}>
              {hasBet ? (
                <>
                  <span className="text-xs mb-0.5">WAITING...</span>
                </>
              ) : (
                <>
                  <span className="text-base">BET</span>
                  <span className="text-sm font-heading">{betAmount.toFixed(2)} INR</span>
                </>
              )}
            </motion.button>
          )}

          {gameState === 'flying' && (
            <motion.button whileTap={hasBet && !hasCashedOut ? { scale: 0.97 } : {}} onClick={onCashOut}
              disabled={!hasBet || hasCashedOut}
              className={`w-full h-full rounded-xl font-bold uppercase flex flex-col items-center justify-center transition-all ${
                !hasBet || hasCashedOut
                  ? 'bg-[#2d2d4a] text-white/30 cursor-not-allowed'
                  : 'bg-gradient-to-b from-[#FF8F00] to-[#E65100] text-white shadow-[0_4px_0_#BF360C] animate-pulse'
              }`}>
              {hasBet && !hasCashedOut ? (
                <>
                  <span className="text-sm">CASH OUT</span>
                  <span className="text-lg font-heading">{(betAmount * multiplier).toFixed(2)}</span>
                </>
              ) : hasCashedOut ? (
                <span className="text-sm text-green-400">✓ Cashed</span>
              ) : (
                <span className="text-xs">No Bet</span>
              )}
            </motion.button>
          )}

          {gameState === 'crashed' && (
            <div className="w-full h-full rounded-xl bg-secondary border border-border flex items-center justify-center">
              <span className="text-muted-foreground text-xs font-bold">NEXT ROUND</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function AviatorGame() {
  const { balance, placeBet, winBet, clearPendingBet } = useWallet()
  const { incrementGames, incrementWins, checkRegistration } = useUser()
  const { shouldWin, recordOutcome } = useGameOutcome()

  const [gameState, setGameState] = useState<GameState>('waiting')
  // displayMultiplier: smoothly interpolated for UI (guide §8 RAF smoothing)
  const [displayMult, setDisplayMult]   = useState(1.0)
  const [crashPoint, setCrashPoint]     = useState(2.0)
  const [timer, setTimer]               = useState(5)
  const [history, setHistory]           = useState<number[]>([2.13, 20.56, 1.26, 6.60, 1.57, 1.54, 3.22, 1.80, 12.5, 1.05])
  const [roundId, setRoundId]           = useState(28076266)
  const [popup, setPopup]               = useState<{ type: 'win' | 'loss' | 'placed'; amount: number; mult: number } | null>(null)
  const [activeTab, setActiveTab]       = useState<'all' | 'my' | 'top'>('all')

  // Bet panel 1
  const [bet1Amount, setBet1Amount]   = useState(10)
  const [bet1Placed, setBet1Placed]   = useState(false)
  const [bet1CashedOut, setBet1CashedOut] = useState(false)
  const [bet1AutoCashout, setBet1AutoCashout] = useState<number | null>(null) // guide §7

  // Bet panel 2
  const [bet2Amount, setBet2Amount]   = useState(10)
  const [bet2Placed, setBet2Placed]   = useState(false)
  const [bet2CashedOut, setBet2CashedOut] = useState(false)
  const [bet2AutoCashout, setBet2AutoCashout] = useState<number | null>(null) // guide §7

  const canvasRef     = useRef<HTMLCanvasElement>(null)
  const animFrameRef  = useRef<number>(0)
  const startTimeRef  = useRef(0)
  const planeImgRef   = useRef<HTMLImageElement | null>(null)
  // Refs for live values inside setInterval callbacks
  const crashPointRef    = useRef(2.0)
  const targetMultRef    = useRef(1.0)  // raw computed multiplier
  const displayMultRef   = useRef(1.0)  // smoothed display value
  const bet1PlacedRef    = useRef(false)
  const bet2PlacedRef    = useRef(false)
  const bet1CashedRef    = useRef(false)
  const bet2CashedRef    = useRef(false)
  const bet1AutoRef      = useRef<number | null>(null)
  const bet2AutoRef      = useRef<number | null>(null)
  const bet1AmountRef    = useRef(10)
  const bet2AmountRef    = useRef(10)

  // Keep refs in sync
  useEffect(() => { bet1PlacedRef.current  = bet1Placed  }, [bet1Placed])
  useEffect(() => { bet2PlacedRef.current  = bet2Placed  }, [bet2Placed])
  useEffect(() => { bet1CashedRef.current  = bet1CashedOut }, [bet1CashedOut])
  useEffect(() => { bet2CashedRef.current  = bet2CashedOut }, [bet2CashedOut])
  useEffect(() => { bet1AutoRef.current    = bet1AutoCashout }, [bet1AutoCashout])
  useEffect(() => { bet2AutoRef.current    = bet2AutoCashout }, [bet2AutoCashout])
  useEffect(() => { bet1AmountRef.current  = bet1Amount  }, [bet1Amount])
  useEffect(() => { bet2AmountRef.current  = bet2Amount  }, [bet2Amount])

  useEffect(() => {
    const img = new Image()
    img.src = '/plane.svg'
    img.onload = () => { planeImgRef.current = img }
  }, [])

  /**
   * ─── CRASH POINT GENERATION (Guide §5 & §12) ──────────────────────────────
   *
   * Standard Aviator distribution: P(crash ≥ X) = 0.99 / X  (1% house edge)
   *
   * willWin = true  → bias crash HIGH so user has time to cashout
   *   Sample from the top 40% of the distribution: crash ≥ 3x
   *
   * willWin = false → bias crash LOW so plane crashes before user reacts
   *   55% → very early (1.01x – 1.50x) — impossible to cashout in time
   *   45% → medium  (1.50x – 2.20x)   — might look cashout-able but usually not
   *
   * Standard formula (no bet): use full provably-fair distribution
   *   r ∈ (0, 1) → crash = 0.99 / (1 - r)  clamped to [1.01, 100]
   * ─────────────────────────────────────────────────────────────────────────
   */
  const generateCrashPoint = useCallback((willWin: boolean): number => {
    if (willWin) {
      // r in (0, 0.67) gives crash ≥ 3x  via  0.99/(1-r)
      const r = Math.random() * 0.67          // keeps crash between 3x and ~100x
      return parseFloat(Math.min(Math.max(1.01, 0.99 / (1 - r)), 200).toFixed(2))
    } else {
      if (Math.random() < 0.55) {
        // Very early crash — plane barely takes off
        return parseFloat((1.01 + Math.random() * 0.49).toFixed(2))  // 1.01 – 1.50x
      } else {
        // Medium crash — looks playable but still unfavorable
        return parseFloat((1.50 + Math.random() * 0.70).toFixed(2))  // 1.50 – 2.20x
      }
    }
  }, [])

  // ── Timer countdown (WAITING phase) ───────────────────────────────────────
  useEffect(() => {
    if (gameState !== 'waiting') return
    const interval = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) { startRound(); return 0 }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [gameState])

  const startRound = () => {
    const anyBet = bet1PlacedRef.current || bet2PlacedRef.current
    let cp: number

    if (anyBet) {
      const totalBet = (bet1PlacedRef.current ? bet1AmountRef.current : 0)
                     + (bet2PlacedRef.current ? bet2AmountRef.current : 0)
      const willWin = shouldWin(totalBet, balance)
      cp = generateCrashPoint(willWin)
    } else {
      // No bet → natural distribution (guide §12): 0.99 / (1 - r)
      const r = Math.random()
      cp = parseFloat(Math.min(Math.max(1.01, 0.99 / (1 - r)), 100).toFixed(2))
    }

    crashPointRef.current = cp
    setCrashPoint(cp)
    targetMultRef.current  = 1.0
    displayMultRef.current = 1.0
    setDisplayMult(1.0)
    setGameState('flying')
    startTimeRef.current = Date.now()
  }

  // ── Flying phase — guide §4 tick rate: 100ms ──────────────────────────────
  useEffect(() => {
    if (gameState !== 'flying') return

    const tick = setInterval(() => {
      const elapsed = (Date.now() - startTimeRef.current) / 1000
      // Guide §4: multiplier = e^(0.06 × elapsed)
      const raw = parseFloat(Math.pow(Math.E, 0.06 * elapsed).toFixed(2))
      targetMultRef.current = raw

      if (raw >= crashPointRef.current) {
        targetMultRef.current = crashPointRef.current
        setDisplayMult(crashPointRef.current)
        handleCrash()
        return
      }

      // ── Guide §7: Auto-cashout check on every tick ──────────────────────
      if (bet1PlacedRef.current && !bet1CashedRef.current && bet1AutoRef.current !== null) {
        if (raw >= bet1AutoRef.current) { executeAutoCashout(1, raw); return }
      }
      if (bet2PlacedRef.current && !bet2CashedRef.current && bet2AutoRef.current !== null) {
        if (raw >= bet2AutoRef.current) { executeAutoCashout(2, raw); return }
      }

      setDisplayMult(raw)
    }, 100)

    return () => clearInterval(tick)
  }, [gameState])

  // ── Auto-cashout executor (guide §7) ─────────────────────────────────────
  const executeAutoCashout = (panel: 1 | 2, mult: number) => {
    const amount = panel === 1 ? bet1AmountRef.current : bet2AmountRef.current
    if (panel === 1) { setBet1CashedOut(true); bet1CashedRef.current = true }
    else             { setBet2CashedOut(true); bet2CashedRef.current = true }
    const winAmount = +(amount * mult).toFixed(2)
    winBet(winAmount, 'Aviator'); incrementWins(); recordOutcome(true); clearPendingBet()
    setPopup({ type: 'win', amount: winAmount, mult })
    setTimeout(() => setPopup(null), 4000)
    toast.success(`Auto cashed out @ ${mult.toFixed(2)}x! +₹${winAmount}`, { duration: 3000 })
  }

  const handleCrash = () => {
    setGameState('crashed')
    if (navigator.vibrate) navigator.vibrate([100, 50, 100])
    const cp = crashPointRef.current

    // Settle all uncashed bets → LOSE (guide §3: settle → LOST)
    if (bet1PlacedRef.current && !bet1CashedRef.current) { recordOutcome(false); clearPendingBet() }
    if (bet2PlacedRef.current && !bet2CashedRef.current) { recordOutcome(false); clearPendingBet() }

    const totalLost = (bet1PlacedRef.current && !bet1CashedRef.current ? bet1AmountRef.current : 0)
                    + (bet2PlacedRef.current && !bet2CashedRef.current ? bet2AmountRef.current : 0)
    if (totalLost > 0) {
      setPopup({ type: 'loss', amount: totalLost, mult: cp })
      setTimeout(() => setPopup(null), 4000)
    }

    setHistory(prev => [cp, ...prev].slice(0, 15))
    setRoundId(prev => prev + 1)

    // Guide §8: auto-reset in 2–3 seconds
    setTimeout(() => {
      setGameState('waiting'); setTimer(5)
      setBet1Placed(false); setBet1CashedOut(false); setBet1AutoCashout(null)
      setBet2Placed(false); setBet2CashedOut(false); setBet2AutoCashout(null)
      bet1PlacedRef.current = false; bet1CashedRef.current = false; bet1AutoRef.current = null
      bet2PlacedRef.current = false; bet2CashedRef.current = false; bet2AutoRef.current = null
    }, 3000)
  }

  const handlePlaceBet = (panel: 1 | 2) => {
    if (!checkRegistration()) return
    if (gameState !== 'waiting') return
    const amount = panel === 1 ? bet1Amount : bet2Amount
    if (amount > balance) { toast.error('Insufficient Balance'); return }
    if (!placeBet(amount, 'Aviator')) return
    incrementGames()
    if (panel === 1) { setBet1Placed(true); bet1PlacedRef.current = true }
    else             { setBet2Placed(true); bet2PlacedRef.current = true }
    setPopup({ type: 'placed', amount, mult: 0 })
    setTimeout(() => setPopup(null), 2000)
  }

  /**
   * ── CASHOUT (Guide §6) ──────────────────────────────────────────────────
   * Standard Aviator: ANY cashout during FLYING phase = WIN
   * payout = betAmount × currentMultiplier
   * Crash before cashout = LOSE (handled in handleCrash)
   * ────────────────────────────────────────────────────────────────────────
   */
  const handleCashOut = (panel: 1 | 2) => {
    if (gameState !== 'flying') return
    const placed    = panel === 1 ? bet1PlacedRef.current  : bet2PlacedRef.current
    const cashedOut = panel === 1 ? bet1CashedRef.current  : bet2CashedRef.current
    if (!placed || cashedOut) return

    const amount     = panel === 1 ? bet1AmountRef.current : bet2AmountRef.current
    const currentMult = targetMultRef.current  // use raw value, not smoothed display

    // Lock immediately — prevent double cashout (guide §6 race condition)
    if (panel === 1) { setBet1CashedOut(true); bet1CashedRef.current = true }
    else             { setBet2CashedOut(true); bet2CashedRef.current = true }

    // ✅ WIN — standard Aviator: cashout during flight always wins
    const winAmount = +(amount * currentMult).toFixed(2)
    winBet(winAmount, 'Aviator')
    incrementWins()
    recordOutcome(true)
    clearPendingBet()
    setPopup({ type: 'win', amount: winAmount, mult: currentMult })
    setTimeout(() => setPopup(null), 4000)
  }

  // Canvas rendering
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width * dpr; canvas.height = rect.height * dpr
    ctx.scale(dpr, dpr)
    const W = rect.width, H = rect.height

    const draw = () => {
      ctx.clearRect(0, 0, W, H)

      // Subtle grid dots matching light theme
      for (let x = 20; x < W; x += 30) {
        for (let y = 20; y < H; y += 30) {
          ctx.fillStyle = 'rgba(0,0,0,0.05)'
          ctx.beginPath()
          ctx.arc(x, y, 1.5, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      if (gameState === 'flying' || gameState === 'crashed') {
        const elapsed = (Date.now() - startTimeRef.current) / 1000
        const maxTime = Math.max(elapsed, 5)
        const currentMult = gameState === 'crashed' ? crashPoint : displayMult
        const points: { x: number; y: number }[] = []
        const steps = 200

        for (let i = 0; i <= steps; i++) {
          const t = (i / steps) * elapsed
          const m = Math.pow(Math.E, 0.06 * t)
          if (m > currentMult) break
          const x = 40 + (t / maxTime) * (W - 60)
          const maxMult = Math.max(currentMult, 2)
          const y = H - 40 - ((m - 1) / (maxMult - 0.8)) * (H - 80)
          points.push({ x, y })
        }

        if (points.length > 1) {
          // Fill area under curve
          const gradient = ctx.createLinearGradient(0, H, 0, 0)
          gradient.addColorStop(0, 'rgba(229,57,53,0.02)')
          gradient.addColorStop(1, gameState === 'crashed' ? 'rgba(229,57,53,0.3)' : 'rgba(229,57,53,0.15)')
          ctx.beginPath()
          ctx.moveTo(points[0].x, H - 40)
          for (const p of points) ctx.lineTo(p.x, p.y)
          ctx.lineTo(points[points.length - 1].x, H - 40)
          ctx.closePath()
          ctx.fillStyle = gradient
          ctx.fill()

          // Curve line
          ctx.beginPath()
          ctx.moveTo(points[0].x, points[0].y)
          for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y)
          ctx.strokeStyle = '#E53935'
          ctx.lineWidth = 3
          ctx.stroke()

          // Plane at end
          const last = points[points.length - 1]
          if (gameState === 'flying' && planeImgRef.current) {
            ctx.save()
            ctx.translate(last.x, last.y)
            if (points.length >= 2) {
              const prev = points[points.length - 2]
              ctx.rotate(Math.atan2(last.y - prev.y, last.x - prev.x))
            }
            ctx.drawImage(planeImgRef.current, -24, -15, 48, 30)
            ctx.restore()
          }
        }
      }

      // Bottom dotted line
      ctx.setLineDash([4, 6])
      ctx.strokeStyle = 'rgba(0,0,0,0.1)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(40, H - 40)
      ctx.lineTo(W - 20, H - 40)
      ctx.stroke()
      ctx.setLineDash([])

      animFrameRef.current = requestAnimationFrame(draw)
    }

    draw()
    return () => cancelAnimationFrame(animFrameRef.current)
  }, [gameState, displayMult, crashPoint])

  return (
    <div className="w-full flex flex-col flex-1 bg-background text-foreground">
      {/* Aviator Sub-Header */}
      <div className="flex items-center justify-between px-3 pt-2 pb-1">
        <div className="flex items-center gap-1.5">
          <span className="text-destructive font-bold text-xs italic font-heading">Aviator</span>
          <span className="material-symbols-outlined text-muted-foreground text-xs">help</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground text-[10px] font-bold">0 INR</span>
          <span className="material-symbols-outlined text-muted-foreground text-xs">menu</span>
        </div>
      </div>

      {/* Round Info + History Combined */}
      <div className="px-3 pb-1 flex items-center justify-between gap-4 shrink-0">
        <div className="flex gap-1 overflow-x-auto pb-0.5 scrollbar-hide flex-1">
          {history.slice(0, 8).map((h, i) => (
            <div key={i} className="flex-shrink-0 px-1.5 py-0.5 rounded-full text-[10px] font-bold font-heading"
              style={{
                color: getMultiplierColor(h),
                background: `${getMultiplierColor(h)}15`,
                border: `1px solid ${getMultiplierColor(h)}30`,
              }}>
              {h.toFixed(1)}x
            </div>
          ))}
        </div>
        <span className="text-muted-foreground text-[8px] font-bold whitespace-nowrap">ID: {roundId}</span>
      </div>

      {/* Game Canvas Area */}
      <div className="mx-3 rounded-xl overflow-hidden relative bg-card border border-border shadow-sm shrink-0" style={{ height: 140 }}>
        <canvas ref={canvasRef} className="w-full h-full" style={{ width: '100%', height: '100%' }} />

        {/* Center Multiplier Overlay */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <AnimatePresence mode="wait">
            {gameState === 'waiting' && (
              <motion.div key="waiting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex flex-col items-center">
                <span className="text-muted-foreground text-[10px] font-bold uppercase tracking-wider">Next In</span>
                <span className="text-4xl font-bold font-timer text-foreground">{timer}s</span>
              </motion.div>
            )}
            {gameState === 'flying' && (
              <motion.div key="flying" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="flex flex-col items-center">
                <motion.span
                  className="text-5xl font-bold font-timer tabular-nums"
                  style={{
                    color: getMultiplierColor(displayMult),
                    textShadow: `0 0 40px ${getMultiplierColor(displayMult)}55`,
                  }}>
                  {displayMult.toFixed(2)}x
                </motion.span>
              </motion.div>
            )}
            {gameState === 'crashed' && (
              <motion.div key="crashed" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                className="flex flex-col items-center">
                <span className="text-3xl font-bold font-heading text-destructive"
                  style={{ textShadow: '0 0 30px rgba(229,57,53,0.4)' }}>FLEW AWAY!</span>
                <span className="text-lg font-bold text-muted-foreground font-timer mt-1">@ {crashPoint.toFixed(2)}x</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Dual Bet Panels */}
      <div className="px-3 mt-2 space-y-1.5">
        <BetPanel panelId={1} gameState={gameState} multiplier={displayMult} balance={balance}
          betAmount={bet1Amount} setBetAmount={setBet1Amount}
          hasBet={bet1Placed} hasCashedOut={bet1CashedOut}
          onPlaceBet={() => handlePlaceBet(1)} onCashOut={() => handleCashOut(1)} />
        <BetPanel panelId={2} gameState={gameState} multiplier={displayMult} balance={balance}
          betAmount={bet2Amount} setBetAmount={setBet2Amount}
          hasBet={bet2Placed} hasCashedOut={bet2CashedOut}
          onPlaceBet={() => handlePlaceBet(2)} onCashOut={() => handleCashOut(2)} />
      </div>

      {/* Bottom Tabs: All Bets / My Bets / Top */}
      <div className="px-3 mt-2 mb-2">
        <div className="flex border-b border-border">
          {(['all', 'my', 'top'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 text-xs font-bold capitalize transition-all ${
                activeTab === tab ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground'
              }`}>
              {tab === 'all' ? 'All Bets' : tab === 'my' ? 'My Bets' : 'Top'}
            </button>
          ))}
        </div>
        <div className="py-3 text-center">
          <span className="text-muted-foreground text-xs font-bold">
            {activeTab === 'all' ? '193 bets this round' : activeTab === 'my' ? 'No bets yet' : 'Top winners today'}
          </span>
        </div>
      </div>

      {/* Win/Lose Popup */}
      <GameResultPopup 
        isOpen={!!popup} 
        result={popup?.type ?? null}
        betAmount={popup?.amount || 0} 
        winAmount={popup?.type === 'win' ? +((popup?.amount || 0)).toFixed(2) : 0}
        message={popup?.type === 'win' ? `Cashed out at ${popup.mult.toFixed(2)}x!` : popup?.type === 'loss' ? `Flew away at ${popup.mult.toFixed(2)}x` : 'Waiting for flight!'}
        onClose={() => setPopup(null)} 
      />
    </div>
  )
}
