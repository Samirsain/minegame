'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { motion, AnimatePresence } from 'framer-motion'
import { Clock, Zap } from 'lucide-react'

interface UnifiedBettingModalProps {
  isOpen: boolean
  countdown: number
  minBet?: number
  maxBet?: number
  onPlaceBet: (amount: number) => void
  gameName: string
  selectedDisplay?: string
}

export function UnifiedBettingModal({ 
  isOpen, 
  countdown, 
  minBet = 10,
  maxBet = 10000,
  onPlaceBet,
  gameName,
  selectedDisplay = ''
}: UnifiedBettingModalProps) {
  const [betAmount, setBetAmount] = useState(minBet.toString())

  const showWaitingPhase = countdown > 15 && countdown <= 30
  const showBettingPhase = countdown <= 15 && countdown > 3

  return (
    <AnimatePresence>
      {isOpen && (showWaitingPhase || showBettingPhase) && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          className="fixed inset-0 flex items-center justify-center z-50 bg-black/70 backdrop-blur-sm"
        >
          {showWaitingPhase ? (
            <Card className="glossy p-12 max-w-lg mx-4 neon-border border-2 text-center">
              <h2 className="text-2xl font-bold text-white mb-4">Next Round Starting</h2>
              <p className="text-gray-400 mb-8">Get ready to place your bets</p>
              
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 100 }}
                className="mb-6"
              >
                <div className="relative w-40 h-40 mx-auto flex items-center justify-center">
                  <svg className="absolute w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="45"
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.1)"
                      strokeWidth="2"
                    />
                    <motion.circle
                      cx="50"
                      cy="50"
                      r="45"
                      fill="none"
                      stroke="url(#gradient)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      initial={{ strokeDasharray: '0 283' }}
                      animate={{ strokeDasharray: `${(283 * (countdown - 15)) / 15} 283` }}
                      transition={{ duration: 0.5 }}
                    />
                    <defs>
                      <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#fbbf24" />
                        <stop offset="100%" stopColor="#f59e0b" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="text-center">
                    <div className="text-5xl font-bold text-white">{countdown}</div>
                    <div className="text-sm text-gray-400 mt-2">seconds</div>
                  </div>
                </div>
              </motion.div>

              <div className="space-y-3">
                <p className="text-gray-300">Betting will open when timer reaches 15 seconds</p>
                <div className="flex items-center justify-center gap-2 text-accent">
                  <Zap className="w-5 h-5 animate-pulse" />
                  <span className="font-semibold">Get Ready!</span>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="glossy p-8 max-w-md mx-4 neon-border border-2">
              <div className="text-center mb-6">
                <h2 className="text-3xl font-bold text-white mb-2">Place Your Bet</h2>
                <p className="text-gray-300 text-sm">Game: <span className="font-semibold">{gameName}</span></p>
              </div>

              <div className="mb-6">
                <div className="flex items-center justify-center gap-3 mb-4">
                  <Clock className="w-5 h-5 text-accent animate-pulse" />
                  <div className="text-4xl font-bold neon-glow">{countdown}</div>
                  <span className="text-gray-400">seconds</span>
                </div>
                <div className="w-full bg-background/50 rounded-full h-2 overflow-hidden">
                  <motion.div
                    className="bg-accent h-2 rounded-full"
                    initial={{ width: '100%' }}
                    animate={{ width: `${(countdown / 15) * 100}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              </div>

              {selectedDisplay && (
                <div className="mb-6">
                  <p className="text-sm text-gray-400 mb-2">Your Selection</p>
                  <div className="glass p-4 rounded-lg text-center border-l-4 border-accent">
                    <p className="text-2xl font-bold text-accent">{selectedDisplay}</p>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Bet Amount (₹)</label>
                  <Input
                    type="number"
                    value={betAmount}
                    onChange={(e) => setBetAmount(e.target.value)}
                    min={minBet}
                    max={maxBet}
                    className="glossy text-lg h-12"
                  />
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {[minBet, minBet * 5, minBet * 10, Math.min(maxBet, minBet * 50)].map((amount) => (
                    <Button
                      key={amount}
                      variant="outline"
                      onClick={() => setBetAmount(amount.toString())}
                      className="glossy text-sm"
                    >
                      ₹{amount}
                    </Button>
                  ))}
                </div>

                <Button
                  onClick={() => onPlaceBet(parseFloat(betAmount))}
                  className="w-full glossy bg-gradient-to-r from-accent to-primary hover:scale-105 transition-transform h-12 font-bold text-base"
                >
                  Place Bet
                </Button>
              </div>
            </Card>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
