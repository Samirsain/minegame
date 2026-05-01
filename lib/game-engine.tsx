'use client'

import { useWallet } from '@/lib/wallet-context'

interface PlayerStats {
  totalBets: number
  totalWins: number
  totalProfit: number
  gamesPlayed: number
}

interface GameOutcome {
  won: boolean
  multiplier: number
  payout: number
  hitProfitLimit: boolean
}

class GameEngine {
  private maxProfit = 1000 // ₹1000 maximum profit

  /**
   * Calculate if player has hit the profit limit
   */
  checkProfitLimit(currentProfit: number): boolean {
    return currentProfit >= this.maxProfit
  }

  /**
   * Process game outcome with profit limit
   */
  processOutcome(
    betAmount: number,
    won: boolean,
    multiplier: number,
    currentProfit: number
  ): GameOutcome {
    const hitLimit = this.checkProfitLimit(currentProfit)
    
    if (hitLimit && won) {
      // Player hit limit, no profit but no loss
      return {
        won: false,
        multiplier: 1,
        payout: betAmount, // Return bet amount only
        hitProfitLimit: true
      }
    }

    if (won) {
      const payout = betAmount * multiplier
      const profit = payout - betAmount
      
      // Check if this win would exceed limit
      if (currentProfit + profit > this.maxProfit) {
        const allowedProfit = this.maxProfit - currentProfit
        return {
          won: true,
          multiplier,
          payout: betAmount + allowedProfit,
          hitProfitLimit: true
        }
      }

      return {
        won: true,
        multiplier,
        payout,
        hitProfitLimit: false
      }
    }

    // Loss
    return {
      won: false,
      multiplier: 0,
      payout: 0,
      hitProfitLimit: false
    }
  }

  /**
   * AVIATOR: Random multiplier with crash
   */
  generateAviatorCrashPoint(): number {
    return 1.2 + Math.random() * 8
  }

  /**
   * PLINKO: Realistic multiplier distribution
   * 20% → 5x, 50% → 1.5x, 20% → 3x, 10% → 1x
   */
  generatePlinkoMultiplier(currentProfit: number): number {
    const hitLimit = this.checkProfitLimit(currentProfit)
    if (hitLimit) return 0
    
    const rand = Math.random() * 100
    
    if (rand < 20) return 5
    if (rand < 70) return 1.5
    if (rand < 90) return 3
    return 1
  }

  /**
   * COLOR PREDICTION: Determine winning number and color
   * Green: 1,2,3,4 (2x), Red: 6,7,8,9 (2x), Violet: 0,5 (4.5x)
   */
  generateColorPredictionResult(): { number: number; color: string; colorNumbers: number[] } {
    const winningNumber = Math.floor(Math.random() * 10)
    
    let color = ''
    let colorNumbers = []
    
    if ([1, 2, 3, 4].includes(winningNumber)) {
      color = 'Green'
      colorNumbers = [1, 2, 3, 4]
    } else if ([6, 7, 8, 9].includes(winningNumber)) {
      color = 'Red'
      colorNumbers = [6, 7, 8, 9]
    } else {
      color = 'Violet'
      colorNumbers = [0, 5]
    }
    
    return { number: winningNumber, color, colorNumbers }
  }

  /**
   * LUDO DICE: Roll 1-6, win if matches
   */
  generateLudoDiceRoll(): number {
    return Math.floor(Math.random() * 6) + 1
  }

  /**
   * Calculate payout for color prediction based on selection
   */
  getColorPredictionPayout(
    selectedNumbers: number[],
    selectedColor: string | null,
    winningNumber: number,
    winningColor: string,
    betAmount: number
  ): { won: boolean; multiplier: number } {
    let isWin = false
    let multiplier = 0

    if (selectedNumbers.includes(winningNumber)) {
      isWin = true
      multiplier = 9 // Number hit
    }

    if (selectedColor === winningColor) {
      isWin = true
      if (selectedColor === 'Violet') {
        multiplier = Math.max(multiplier, 4.5)
      } else {
        multiplier = Math.max(multiplier, 2)
      }
    }

    return { won: isWin, multiplier }
  }
}

export const gameEngine = new GameEngine()
