'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { motion, AnimatePresence } from 'framer-motion'
import { Clock } from 'lucide-react'

interface BettingModalProps {
  isOpen: boolean
  countdown: number
  minBet?: number
  maxBet?: number
  onPlaceBet: (amount: number) => void
  gameName: string
}

export function BettingModal({ 
  isOpen, 
  countdown, 
  minBet = 10,
  maxBet = 10000,
  onPlaceBet,
  gameName 
}: BettingModalProps) {
  const [betAmount, setBetAmount] = useState(minBet.toString())

  return (
    <AnimatePresence>
      {isOpen && countdown > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          className="fixed inset-0 flex items-center justify-center z-50 bg-black/70 backdrop-blur-sm"
        >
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
                  animate={{ width: `${(countdown / 30) * 100}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>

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
                disabled={countdown <= 3}
                className="w-full glossy bg-gradient-to-r from-accent to-primary hover:scale-105 transition-transform h-12 font-bold text-base"
              >
                Place Bet
              </Button>
            </div>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
