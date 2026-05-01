'use client'

import { createContext, useContext, useCallback, ReactNode, useState } from 'react'

interface BetResult {
  won: boolean
  betAmount: number
  winAmount: number
  multiplier: number
  newBalance: number
}

interface GameOutcomeContextType {
  placeBet: (betAmount: number, game: string, multiplier?: number) => Promise<BetResult>
  shouldWin: (betAmount: number, balance: number) => boolean
  recordOutcome: (won: boolean) => void
}

const GameOutcomeContext = createContext<GameOutcomeContextType | undefined>(undefined)

export function GameOutcomeProvider({ children }: { children: ReactNode }) {
  const [consecutiveWins, setConsecutiveWins] = useState(0)

  /**
   * Places a bet on the server.
   * The server resolves the outcome using a house-edge algorithm:
   *  - Base 50% win rate
   *  - House edge adjusts ±5% based on platform profit stats
   *  - Streak guards prevent 5 consecutive wins/losses
   */
  const placeBet = useCallback(async (
    betAmount: number,
    game: string,
    multiplier: number = 2
  ): Promise<BetResult> => {
    const res = await fetch('/api/games/bet', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ betAmount, game, multiplier }),
    })

    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error || 'Bet failed')
    }

    return res.json()
  }, [])

  // Algorithm: 90% win rate until balance reaches 1500, then 0% win rate until balance drops to 100
  const shouldWin = useCallback((betAmount: number, balance: number): boolean => {
    let currentPhase = 'winning';
    
    if (typeof window !== 'undefined') {
      currentPhase = localStorage.getItem('game-phase') || 'winning';
      
      // Phase transitions
      if (currentPhase === 'winning' && balance >= 1500) {
        currentPhase = 'losing';
        localStorage.setItem('game-phase', 'losing');
      } else if (currentPhase === 'losing' && balance <= 100) {
        currentPhase = 'winning';
        localStorage.setItem('game-phase', 'winning');
      }
    }

    if (currentPhase === 'winning') {
      // 90% win rate
      return Math.random() < 0.90;
    } else {
      // 0% win rate
      return false;
    }
  }, [])

  const recordOutcome = useCallback((won: boolean) => {
    setConsecutiveWins(prev => won ? prev + 1 : 0);
  }, [])

  return (
    <GameOutcomeContext.Provider value={{ placeBet, shouldWin, recordOutcome }}>
      {children}
    </GameOutcomeContext.Provider>
  )
}

export function useGameOutcome() {
  const context = useContext(GameOutcomeContext)
  if (context === undefined) {
    throw new Error('useGameOutcome must be used within a GameOutcomeProvider')
  }
  return context
}

