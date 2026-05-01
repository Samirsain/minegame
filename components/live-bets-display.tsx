'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TrendingUp, Flame } from 'lucide-react'
import { useWallet } from '@/lib/wallet-context'

interface LiveBetChip {
  id: string
  userId: string
  playerName: string
  amount: number
  game: string
  timestamp: Date
  multiplier?: number
  won?: boolean
}

export function LiveBetsDisplay() {
  const [bets, setBets] = useState<LiveBetChip[]>([])
  const { transactions } = useWallet()
  const [isMounted, setIsMounted] = useState(false)
  
  useEffect(() => {
    setIsMounted(true)
  }, [])
  
  useEffect(() => {
    // Extract real bets from wallet transactions
    const betTransactions = transactions
      .filter(t => t.type === 'bet')
      .reverse()
      .slice(0, 5)
      .map(t => ({
        id: t.id,
        userId: `USER-${Math.random().toString(36).substr(2, 8).toUpperCase()}`,
        playerName: `Player ${t.id.slice(0, 4)}`,
        amount: t.amount,
        game: t.game || 'Game',
        timestamp: t.date,
        multiplier: 1,
        won: false,
      }))
    
    setBets(betTransactions as LiveBetChip[])
  }, [transactions])
  
  // Simulate additional random bets for demo
  useEffect(() => {
    if (!isMounted) return
    
    const interval = setInterval(() => {
      const games = ['Plinko', 'Aviator', 'Color Prediction', 'Ludo Dice']
      const newBet: LiveBetChip = {
        id: Math.random().toString(36),
        userId: `USER-${Math.random().toString(36).substr(2, 8).toUpperCase()}`,
        playerName: `Player ${Math.floor(Math.random() * 9999)}`,
        amount: Math.floor(Math.random() * 500) + 10,
        game: games[Math.floor(Math.random() * games.length)],
        timestamp: new Date(),
        multiplier: 1 + Math.random() * 5,
        won: Math.random() > 0.4,
      }
      
      setBets(prev => [newBet, ...prev.slice(0, 4)])
      
      setTimeout(() => {
        setBets(prev => prev.filter(b => b.id !== newBet.id))
      }, 8000)
    }, 6000)
    
    return () => clearInterval(interval)
  }, [isMounted])
  
  if (!isMounted) return null
  
  const formatTime = (date: Date) => {
    const now = new Date()
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000)
    
    if (diff < 60) return `${diff}s ago`
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    return `${Math.floor(diff / 3600)}h ago`
  }
  
  return (
    <div className="fixed bottom-4 right-4 z-40 space-y-2 max-w-sm">
      <div className="text-xs font-bold text-muted-foreground mb-2 px-2">
        LIVE BETS
      </div>
      
      <AnimatePresence>
        {bets.map((bet, index) => (
          <motion.div
            key={bet.id}
            initial={{ opacity: 0, x: 100, y: -20 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: 100 }}
            transition={{ delay: index * 0.05 }}
            className={`glossy p-3 rounded-lg border-2 backdrop-blur-xl shadow-xl ${
              bet.won 
                ? 'border-green-500/50 bg-gradient-to-r from-green-950/40 to-emerald-950/40' 
                : 'border-amber-500/50 bg-gradient-to-r from-amber-950/40 to-orange-950/40'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              {/* Left section - Chip visual */}
              <div className="flex-1">
                <div className="text-xs font-bold text-accent mb-1">
                  {bet.userId}
                </div>
                
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs px-2 py-1 rounded bg-background/60 font-mono">
                    ₹{bet.amount}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {bet.game}
                  </span>
                </div>
                
                <div className="text-xs text-muted-foreground/70">
                  {formatTime(bet.timestamp)}
                </div>
              </div>
              
              {/* Right section - Status indicator */}
              <div className="flex flex-col items-end gap-1">
                {bet.won ? (
                  <>
                    <div className="w-8 h-8 rounded-full flex items-center justify-center bg-green-500/20">
                      <TrendingUp className="w-4 h-4 text-green-400" />
                    </div>
                    <div className="text-xs font-bold text-green-400">
                      {bet.multiplier?.toFixed(2)}x
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-8 h-8 rounded-full flex items-center justify-center bg-amber-500/20">
                      <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
                    </div>
                    <div className="text-xs text-amber-400">Placed</div>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
