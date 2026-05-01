'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useWallet } from '@/lib/wallet-context'
import { useUser } from '@/lib/user-context'
import { useGameOutcome } from '@/lib/game-outcome-controller'
import { BetPanel } from '@/components/bet-panel'
import { GameResultPopup } from '@/components/game-result-popup'
import { toast } from 'sonner'

export type GamePhase = 'idle' | 'playing' | 'crashed' | 'cashed_out'
export type TileState = 'hidden' | 'safe' | 'mine' | 'revealed_mine'

function getMultiplier(totalTiles: number, mineCount: number, revealedCount: number): number {
  if (revealedCount === 0) return 1.00
  const houseEdge = 0.03 // 3%
  let probability = 1
  for (let i = 0; i < revealedCount; i++) {
    const safeTiles = totalTiles - mineCount - i
    const remainingTiles = totalTiles - i
    probability *= safeTiles / remainingTiles
  }
  const rawMultiplier = 1 / probability
  const fairMultiplier = rawMultiplier * (1 - houseEdge)
  return Math.max(1.01, Math.floor(fairMultiplier * 100) / 100)
}

export function MinesGame() {
  const { balance, placeBet, winBet, clearPendingBet } = useWallet()
  const { incrementGames, incrementWins, checkRegistration } = useUser()
  const { shouldWin, recordOutcome } = useGameOutcome()

  const [phase, setPhase] = useState<GamePhase>('idle')
  const [betAmount, setBetAmount] = useState(10)
  const [mineCount, setMineCount] = useState(3)
  
  const [grid, setGrid] = useState<TileState[]>(Array(25).fill('hidden'))
  const [minePositions, setMinePositions] = useState<number[]>([])
  const [revealedCount, setRevealedCount] = useState(0)
  const [currentMultiplier, setCurrentMultiplier] = useState(1.0)
  const [nextMultiplier, setNextMultiplier] = useState(1.0)
  const [willWinState, setWillWinState] = useState(true)
  
  const [showResultPopup, setShowResultPopup] = useState(false)
  const [lastResult, setLastResult] = useState<{ type: 'win' | 'loss' | 'placed'; winAmount: number; betAmount: number; multiplier: number } | null>(null)

  useEffect(() => {
    if (phase === 'idle') {
      setNextMultiplier(getMultiplier(25, mineCount, 1))
    }
  }, [mineCount, phase])

  const adjustBet = (delta: number) => {
    if (phase === 'playing') return
    setBetAmount((prev) => Math.max(10, prev + delta))
  }

  const handleStart = () => {
    if (!checkRegistration()) return
    if (betAmount > balance) {
      toast.error('Insufficient Balance')
      return
    }
    if (!placeBet(betAmount, 'Mines')) return
    
    incrementGames()
    
    const willWin = shouldWin(betAmount, balance)
    setWillWinState(willWin)
    
    // Generate mines
    const positions: number[] = []
    const available = Array.from({ length: 25 }, (_, i) => i)
    
    // Simulated rig: if shouldWin is false, force a mine on early random click
    // In a real provably fair game, the seed determines everything regardless of willWin.
    for (let i = 0; i < mineCount; i++) {
      const idx = Math.floor(Math.random() * available.length)
      positions.push(available[idx])
      available.splice(idx, 1)
    }
    
    setMinePositions(positions)
    setGrid(Array(25).fill('hidden'))
    setRevealedCount(0)
    setCurrentMultiplier(1.0)
    setNextMultiplier(getMultiplier(25, mineCount, 1))
    setPhase('playing')
    
    setLastResult({ type: 'placed', winAmount: 0, betAmount, multiplier: 1.0 })
    setShowResultPopup(true)
    setTimeout(() => setShowResultPopup(false), 2000)
  }

  const handleTileClick = (index: number) => {
    if (phase !== 'playing') return
    if (grid[index] !== 'hidden') return

    let isMine = minePositions.includes(index)

    // Algorithm override
    if (!willWinState) {
      // Force lose on the first click
      if (revealedCount === 0) {
        isMine = true
        if (!minePositions.includes(index)) {
          const newPos = [...minePositions]
          newPos[0] = index
          setMinePositions(newPos)
        }
      }
    } else {
      // Prevent losing on the first click if they are supposed to win
      if (revealedCount === 0 && isMine) {
        isMine = false
        const newPos = [...minePositions]
        const available = Array.from({ length: 25 }, (_, i) => i).filter(i => i !== index && !minePositions.includes(i))
        newPos[newPos.indexOf(index)] = available[Math.floor(Math.random() * available.length)]
        setMinePositions(newPos)
      }
    }

    if (isMine) {
      // Boom!
      const newGrid = [...grid]
      newGrid[index] = 'mine'
      minePositions.forEach(pos => {
        if (pos !== index && newGrid[pos] === 'hidden') {
          newGrid[pos] = 'revealed_mine'
        }
      })
      setGrid(newGrid)
      setPhase('crashed')
      recordOutcome(false)
      clearPendingBet()
      setLastResult({ type: 'loss', winAmount: 0, betAmount, multiplier: currentMultiplier })
      
      setTimeout(() => setShowResultPopup(true), 500)
    } else {
      // Safe!
      const newGrid = [...grid]
      newGrid[index] = 'safe'
      setGrid(newGrid)
      
      const newCount = revealedCount + 1
      setRevealedCount(newCount)
      
      const newMult = getMultiplier(25, mineCount, newCount)
      setCurrentMultiplier(newMult)
      
      if (newCount === 25 - mineCount) {
        // Auto cashout
        handleCashout(newMult)
      } else {
        setNextMultiplier(getMultiplier(25, mineCount, newCount + 1))
      }
    }
  }

  const handleCashout = (overrideMult?: number) => {
    if (phase !== 'playing' || revealedCount === 0) return
    
    const mult = typeof overrideMult === 'number' ? overrideMult : currentMultiplier
    const winAmount = +(betAmount * mult).toFixed(2)
    
    const newGrid = [...grid]
    minePositions.forEach(pos => {
      if (newGrid[pos] === 'hidden') {
        newGrid[pos] = 'revealed_mine'
      }
    })
    setGrid(newGrid)
    setPhase('cashed_out')
    
    winBet(winAmount, 'Mines')
    incrementWins()
    recordOutcome(true)
    clearPendingBet()
    setLastResult({ type: 'win', winAmount, betAmount, multiplier: mult })
    
    setTimeout(() => setShowResultPopup(true), 500)
  }

  const handleReset = () => {
    setPhase('idle')
    setGrid(Array(25).fill('hidden'))
    setRevealedCount(0)
    setCurrentMultiplier(1.0)
    setNextMultiplier(getMultiplier(25, mineCount, 1))
  }

  return (
    <div className="w-full flex flex-col flex-1 bg-background text-foreground">
      <div className="px-4 pt-4 space-y-4">

        {/* ── Status / Multiplier Display ───────────────── */}
        <div className="rounded-3xl p-5 flex flex-col items-center justify-center relative overflow-hidden min-h-[148px] bg-card border border-border shadow-sm">
          {/* Ambient glow orb */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 pointer-events-none w-[200px] h-[100px] bg-primary/5 blur-[30px] rounded-full" />

          <AnimatePresence mode="wait">
            {phase === 'idle' && (
              <motion.div key="idle" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="flex flex-col items-center gap-3 z-10">
                <div className="text-[10px] font-bold tracking-[4px] uppercase text-primary">Select Mines Count</div>
                <div className="flex items-center gap-2">
                  {[1, 3, 5, 10, 20].map(m => (
                    <motion.button key={m} whileTap={{ scale: 0.88 }} onClick={() => setMineCount(m)}
                      className={`w-11 h-11 rounded-xl font-bold text-sm transition-all border ${
                        mineCount === m
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-secondary text-foreground border-border hover:bg-muted'
                      }`}>
                      {m}
                    </motion.button>
                  ))}
                </div>
                <div className="text-[10px] text-muted-foreground">
                  Next tile: <span className="text-primary font-bold">{nextMultiplier.toFixed(2)}x</span>
                </div>
              </motion.div>
            )}

            {phase === 'playing' && (
              <motion.div key="playing" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-2 z-10">
                <div className="text-[10px] font-bold tracking-[4px] uppercase text-muted-foreground">Multiplier</div>
                <motion.div
                  key={currentMultiplier}
                  initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                  className="font-bold text-primary font-timer leading-none text-[48px]">
                  {currentMultiplier.toFixed(2)}x
                </motion.div>
                <div className="text-xs text-muted-foreground mt-1">
                  Next: {nextMultiplier.toFixed(2)}x · {revealedCount}/{25 - mineCount} safe cells
                </div>
              </motion.div>
            )}

            {phase === 'crashed' && (
              <motion.div key="crashed" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 400 }} className="flex flex-col items-center gap-2 z-10">
                <motion.div animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 0.5, repeat: 2 }}
                  className="font-bold font-heading text-[44px] text-destructive drop-shadow-md tracking-widest">
                  💥 BOOM!
                </motion.div>
                <div className="font-bold text-sm text-destructive/80">Lost ₹{betAmount}</div>
              </motion.div>
            )}

            {phase === 'cashed_out' && (
              <motion.div key="cashed_out" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 300 }} className="flex flex-col items-center gap-2 z-10">
                <div className="font-bold font-heading text-[32px] text-primary drop-shadow-md tracking-widest">
                  ✅ CASHED OUT!
                </div>
                <div className="font-bold text-xl font-timer text-brand-green">
                  +₹{(betAmount * currentMultiplier).toFixed(2)}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Mines Grid ────────────────────────────────── */}
        <div className="rounded-3xl p-4 bg-secondary border border-border">
          <div className="grid grid-cols-5 gap-2">
            {grid.map((state, i) => (
              <motion.button
                key={i}
                onClick={() => handleTileClick(i)}
                disabled={phase !== 'playing' || state !== 'hidden'}
                whileTap={phase === 'playing' && state === 'hidden' ? { scale: 0.88 } : {}}
                className={`aspect-square rounded-2xl flex items-center justify-center relative overflow-hidden transition-all border shadow-sm ${
                  state === 'hidden'
                    ? phase === 'playing' ? 'bg-card border-border cursor-pointer text-muted-foreground text-2xl font-bold' : 'bg-card border-border cursor-default text-muted-foreground text-2xl font-bold'
                    : state === 'safe'
                    ? 'bg-brand-green text-white border-brand-green/30'
                    : state === 'mine'
                    ? 'bg-destructive text-white border-destructive/50 shadow-md'
                    : 'bg-destructive/20 border-destructive/20'
                }`}
              >
                {state === 'hidden' && phase === 'idle' && <span>?</span>}
                {state === 'hidden' && phase === 'playing' && (
                  <motion.div animate={{ x: [-80, 80] }} transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 1 }}
                    className="absolute inset-0 pointer-events-none bg-gradient-to-tr from-transparent via-primary/5 to-transparent" />
                )}
                {state === 'safe' && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400 }}>
                    <span style={{ fontSize: 28 }}>⭐</span>
                  </motion.div>
                )}
                {(state === 'mine' || state === 'revealed_mine') && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500 }} className="flex items-center justify-center">
                    <img src="/assets/minebomb.svg" alt="Mine" style={{ width: 36, height: 36, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.4))' }} />
                  </motion.div>
                )}
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Bottom Controls ───────────────────────────── */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-card/90 backdrop-blur-md border-t border-border pb-[max(16px,env(safe-area-inset-bottom))]">
        <div className="max-w-[448px] mx-auto px-4 pt-3 space-y-3">

          {/* Bet row — only visible when idle */}
          {phase === 'idle' && (
            <div className="flex items-center gap-2 rounded-2xl p-2 bg-secondary border border-border">
              <motion.button whileTap={{ scale: 0.82, rotate: -12 }} onClick={() => adjustBet(-10)}
                className="h-11 w-11 rounded-xl flex items-center justify-center shrink-0 bg-white border border-border text-foreground hover:bg-muted shadow-sm">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="5" y1="12" x2="19" y2="12"/></svg>
              </motion.button>
              <div className="flex-1 flex flex-col items-center">
                <span className="text-[9px] font-bold tracking-[3px] uppercase mb-0.5 text-muted-foreground">Bet Amount</span>
                <div className="flex items-baseline gap-1 text-foreground">
                  <span className="text-primary text-sm font-bold">₹</span>
                </div>
              </div>
              <motion.button whileTap={{ scale: 0.82, rotate: 12 }} onClick={() => adjustBet(10)}
                className="h-11 w-11 rounded-xl flex items-center justify-center shrink-0 bg-primary text-primary-foreground border border-primary shadow-sm hover:opacity-90">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              </motion.button>
            </div>
          )}

          {/* Quick amounts — only idle */}
          {phase === 'idle' && (
            <div className="grid grid-cols-4 gap-2">
              {[10, 50, 100, 500].map(amt => (
                <motion.button key={amt} whileTap={{ scale: 0.88 }} onClick={() => setBetAmount(amt)}
                  className={`h-8 rounded-xl text-xs font-bold border ${
                    betAmount === amt ? 'bg-primary text-primary-foreground border-primary' : 'bg-secondary text-foreground border-border hover:bg-muted'
                  }`}>
                  ₹{amt}
                </motion.button>
              ))}
            </div>
          )}

          {/* CTA Button */}
          {phase === 'idle' && (
            <motion.button whileTap={{ scale: 0.97, y: 4 }} onClick={handleStart} disabled={betAmount > balance}
              className="w-full h-14 rounded-2xl font-bold text-xl tracking-widest uppercase flex items-center justify-center disabled:opacity-40 font-heading bg-primary text-primary-foreground shadow-sm">
              ⚡ Start Game
            </motion.button>
          )}

          {phase === 'playing' && revealedCount === 0 && (
            <div className="w-full h-14 rounded-2xl font-bold text-xl tracking-widest flex items-center justify-center font-heading bg-secondary text-muted-foreground border border-border">
              👆 Pick a Tile
            </div>
          )}

          {phase === 'playing' && revealedCount > 0 && (
            <motion.button whileTap={{ scale: 0.97, y: 4 }} onClick={() => handleCashout()}
              className="w-full h-14 rounded-2xl font-bold text-xl tracking-widest uppercase flex items-center justify-center font-heading bg-brand-green text-white shadow-sm">
              💰 Cash Out ₹{(betAmount * currentMultiplier).toFixed(2)}
            </motion.button>
          )}

          {(phase === 'crashed' || phase === 'cashed_out') && (
            <motion.button whileTap={{ scale: 0.97, y: 4 }} onClick={handleReset}
              className="w-full h-14 rounded-2xl font-bold text-xl tracking-widest uppercase flex items-center justify-center font-heading bg-primary text-primary-foreground shadow-sm">
              🔄 Play Again
            </motion.button>
          )}
        </div>
      </div>

      {lastResult && (
        <GameResultPopup
          isOpen={showResultPopup}
          result={lastResult.type}
          betAmount={lastResult.betAmount}
          winAmount={lastResult.winAmount}
          onClose={() => setShowResultPopup(false)}
          message={lastResult.type === 'win' ? `Cashed out at ${lastResult.multiplier}x!` : lastResult.type === 'loss' ? 'You hit a mine! 💣' : undefined}
        />
      )}
    </div>
  )
}
