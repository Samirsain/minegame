'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Users, TrendingUp } from 'lucide-react'

export function LiveBettingActivity({ gameName }: { gameName: string }) {
  const [totalBetAmount, setTotalBetAmount] = useState(0)
  const [recentBets, setRecentBets] = useState<Array<{ user: string; amount: number; id: string }>>([])
  const [activePlayers, setActivePlayers] = useState(0)

  useEffect(() => {
    const initialAmount = 15000 + Math.floor(Math.random() * 35000)
    setTotalBetAmount(initialAmount)
    setActivePlayers(2000 + Math.floor(Math.random() * 3000))

    // Generate fake betting activity
    const interval = setInterval(() => {
      const fakeUsers = [
        'RajKing777', 'Mumbai_Player', 'Lucky_Winner', 'ProGamer99', 
        'BettingKing', 'WinMaster', 'ChampionBet', 'VIP_User', 
        'HighRoller', 'Fortune_Seeker', 'Ace_Player', 'Gold_Rush',
        'Diamond_VIP', 'Mega_Winner', 'Cash_Master', 'Star_Player'
      ]
      
      const randomUser = fakeUsers[Math.floor(Math.random() * fakeUsers.length)]
      const randomAmount = [100, 250, 500, 750, 1000, 1500, 2000, 2500, 3000, 5000][Math.floor(Math.random() * 10)]
      
      const newBet = {
        user: randomUser,
        amount: randomAmount,
        id: `${Date.now()}-${Math.random()}`
      }
      
      setRecentBets(prev => [newBet, ...prev.slice(0, 4)])
      setTotalBetAmount(prev => prev + randomAmount)
      setActivePlayers(prev => {
        const change = Math.floor(Math.random() * 50) * (Math.random() > 0.5 ? 1 : -1)
        return Math.max(2000, Math.min(5000, prev + change))
      })
    }, 2000 + Math.random() * 2000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="space-y-3">
      {/* Total Bet & Active Players Display */}
      <div className="p-4 rounded-3xl border border-primary/20 bg-primary/5 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary animate-pulse" />
            <span className="text-xs text-muted-foreground font-semibold">This Round</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-brand-green" />
            <span className="text-xs text-brand-green font-bold">{activePlayers.toLocaleString()} playing</span>
          </div>
        </div>
        <motion.div
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-center"
        >
          <div className="text-3xl font-bold font-timer text-primary"
            style={{
              textShadow: '0 0 20px rgba(245, 166, 35, 0.3), 0 0 40px rgba(245, 166, 35, 0.1)',
            }}
          >
            ₹{totalBetAmount.toLocaleString()}
          </div>
          <div className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground mt-1">Total Bets Placed</div>
        </motion.div>
      </div>

      {/* Recent Live Bets */}
      <div className="p-3 rounded-2xl border border-border bg-card shadow-sm mt-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 rounded-full bg-brand-green animate-pulse"></div>
          <span className="text-[10px] font-bold tracking-[2px] uppercase text-muted-foreground">Live Bets</span>
        </div>
        
        <div className="space-y-2">
          <AnimatePresence mode="popLayout">
            {recentBets.map((bet) => (
              <motion.div
                key={bet.id}
                initial={{ opacity: 0, x: -20, scale: 0.8 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 20, scale: 0.8 }}
                transition={{ duration: 0.3 }}
                className="flex items-center justify-between bg-secondary rounded-lg px-3 py-2 border border-border"
              >
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-[10px] font-bold text-primary-foreground">
                    {bet.user[0]}
                  </div>
                  <span className="text-xs text-foreground font-semibold">{bet.user}</span>
                </div>
                <span className="text-sm font-bold font-timer text-primary">₹{bet.amount.toLocaleString()}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
