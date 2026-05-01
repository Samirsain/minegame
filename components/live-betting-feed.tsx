'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TrendingUp } from 'lucide-react'

interface BetActivity {
  id: string
  username: string
  game: string
  amount: number
  selected: string
  time: Date
}

export function LiveBettingFeed() {
  const [bets, setBets] = useState<BetActivity[]>([])

  useEffect(() => {
    const games = ['Ludo Dice', 'Color Prediction', 'Aviator', 'Plinko']
    const userNames = ['Rajesh K.', 'Priya S.', 'Amit P.', 'Sneha M.', 'Vikram R.', 'Anjali T.', 'Ravi K.', 'Deepa N.', 'Arjun M.', 'Zara K.']
    const selections = ['1,3,5', 'Red', '2x', '5,6', 'Green', 'High', '1,2', 'Violet', 'Low', '3,4,6']
    
    const generateBet = () => {
      const newBet: BetActivity = {
        id: Math.random().toString(),
        username: userNames[Math.floor(Math.random() * userNames.length)],
        game: games[Math.floor(Math.random() * games.length)],
        amount: Math.floor(Math.random() * 5000) + 100,
        selected: selections[Math.floor(Math.random() * selections.length)],
        time: new Date()
      }
      
      setBets(prev => [newBet, ...prev.slice(0, 4)])
    }

    // Initial bets
    Array.from({ length: 5 }).forEach(() => generateBet())

    // Add new bet every 3-6 seconds
    const interval = setInterval(() => {
      generateBet()
    }, Math.random() * 3000 + 3000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="space-y-2 mt-3 max-h-40 overflow-hidden">
      <div className="flex items-center gap-2 mb-2">
        <TrendingUp className="w-4 h-4 text-green-400" />
        <span className="text-xs font-bold text-green-400">Live Bets</span>
      </div>
      
      <AnimatePresence mode="popLayout">
        {bets.map((bet) => (
          <motion.div
            key={bet.id}
            initial={{ opacity: 0, x: -20, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.95 }}
            className="glass p-2 rounded-lg border border-green-500/20"
          >
            <div className="flex items-center justify-between text-xs">
              <div className="flex-1">
                <p className="font-semibold text-white">{bet.username}</p>
                <p className="text-[10px] text-gray-400">{bet.game} • {bet.selected}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-green-400">₹{bet.amount}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
