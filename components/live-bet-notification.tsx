'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TrendingUp, User } from 'lucide-react'

interface LiveBet {
  id: string
  player: string
  game: string
  amount: number
  won: boolean
  winAmount?: number
}

export function LiveBetNotification() {
  const [bets, setBets] = useState<LiveBet[]>([])
  
  const games = ['Plinko', 'Ludo Dice', 'Color Prediction', 'Aviator']
  const names = ['Rahul', 'Priya', 'Amit', 'Sneha', 'Raj', 'Anjali', 'Vikram', 'Pooja']
  
  useEffect(() => {
    const interval = setInterval(() => {
      const newBet: LiveBet = {
        id: Math.random().toString(),
        player: names[Math.floor(Math.random() * names.length)],
        game: games[Math.floor(Math.random() * games.length)],
        amount: Math.floor(Math.random() * 500) + 50,
        won: Math.random() > 0.4,
      }
      
      if (newBet.won) {
        newBet.winAmount = newBet.amount * (Math.random() * 4 + 1.5)
      }
      
      setBets(prev => [newBet, ...prev.slice(0, 3)])
      
      // Remove after 5 seconds
      setTimeout(() => {
        setBets(prev => prev.filter(b => b.id !== newBet.id))
      }, 5000)
      
    }, 8000)
    
    return () => clearInterval(interval)
  }, [])
  
  return (
    <div className="fixed top-24 right-4 z-50 space-y-2 max-w-sm">
      <AnimatePresence>
        {bets.map((bet) => (
          <motion.div
            key={bet.id}
            initial={{ opacity: 0, x: 100, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.8 }}
            className={`glossy p-4 rounded-xl border-2 ${
              bet.won ? 'border-green-500/50 bg-green-950/30' : 'border-red-500/50 bg-red-950/30'
            } backdrop-blur-xl shadow-2xl`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                bet.won ? 'bg-green-500/20' : 'bg-red-500/20'
              }`}>
                {bet.won ? (
                  <TrendingUp className="w-5 h-5 text-green-400" />
                ) : (
                  <User className="w-5 h-5 text-red-400" />
                )}
              </div>
              
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white">{bet.player}</span>
                  <span className="text-xs text-muted-foreground">just played</span>
                </div>
                <div className="text-sm text-primary">{bet.game}</div>
                {bet.won && bet.winAmount && (
                  <div className="text-green-400 font-bold">
                    Won ₹{bet.winAmount.toFixed(0)}!
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
