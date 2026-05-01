'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { TopAppBar } from '@/components/top-app-bar'
import { BottomNav } from '@/components/bottom-nav'
import { WalletProvider } from '@/lib/wallet-context'
import { UserProvider, useUser } from '@/lib/user-context'

const games = [
  {
    id: 'aviator',
    title: 'Aviator',
    subtitle: 'Unlimited Multi',
    image: '/assets/aviator.png',
    href: '/games/aviator',
    color: '#10B981',
    darkColor: '#059669',
    players: 14500,
  },
  {
    id: 'ludo-dice',
    title: 'Ludo Dice',
    subtitle: 'Roll & Multiply',
    image: '/assets/dice.png',
    href: '/games/ludo-dice',
    color: '#F5A623',
    darkColor: '#D97706',
    players: 12800,
  },
  {
    id: 'color-predict',
    title: 'Color Predict',
    subtitle: '3× Instant Win',
    image: '/assets/color-predit.png',
    href: '/games/color-prediction',
    color: '#00ADB5',
    darkColor: '#007A80',
    players: 11200,
  },
  {
    id: 'plinko',
    title: 'Plinko',
    subtitle: 'Win up to 9×',
    image: '/assets/plinko.png',
    href: '/games/plinko',
    color: '#A855F7',
    darkColor: '#7C3AED',
    players: 13600,
  },
  {
    id: 'mines',
    title: 'Mines',
    subtitle: 'Find the Diamonds',
    image: '/assets/mine.png',
    href: '/games/mines',
    color: '#EF4444',
    darkColor: '#DC2626',
    players: 15300,
  },
]

function GamesContent() {
  const router = useRouter()
  const [activePlayers, setActivePlayers] = useState<Record<string, number>>({})

  useEffect(() => {
    const initial: Record<string, number> = {}
    games.forEach(g => { initial[g.id] = g.players + Math.floor(Math.random() * 3000) })
    setActivePlayers(initial)

    const interval = setInterval(() => {
      setActivePlayers(prev => {
        const updated = { ...prev }
        games.forEach(g => {
          const change = Math.floor(Math.random() * 300) - 150
          updated[g.id] = Math.max(10000, (prev[g.id] || g.players) + change)
        })
        return updated
      })
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <TopAppBar />

      <main className="flex-1 pt-20 pb-nav px-page overflow-y-auto space-y-6">
        {/* Premium Banner Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative group rounded-3xl overflow-hidden shadow-2xl shadow-primary/10 border border-primary/10 bg-card"
        >
          <img
            src="/assets/banner/game.webp"
            alt="Games Promo Banner"
            className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
            loading="eager"
          />
        </motion.div>

        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-6 bg-primary rounded-full" />
            <h1 className="text-2xl font-heading font-bold text-foreground tracking-tight">Game Arena</h1>
          </div>
          <p className="text-sm text-muted-foreground ml-3.5">Experience the next generation of winning</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {games.map((game, index) => (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.07, duration: 0.4 }}
              className="group flex flex-col"
              onClick={() => router.push(game.href)}
            >
              {/* Game Card Image */}
              <div 
                className="relative aspect-[1/1] rounded-3xl overflow-hidden cursor-pointer border border-border bg-card shadow-sm group-hover:shadow-md transition-all duration-300"
              >
                <img
                  src={game.image}
                  alt={game.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  loading={index < 2 ? "eager" : "lazy"}
                />
                
                {/* Live Players Badge */}
                <div className="absolute top-2.5 left-2.5 z-10">
                  <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10">
                    <div className="w-1.5 h-1.5 rounded-full pulse-dot" style={{ background: game.color }} />
                    <span className="text-[9px] font-bold text-white uppercase tracking-wider">
                      {(activePlayers[game.id] || game.players).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Game Info Below Image */}
              <div className="mt-3 px-1 space-y-2.5">
                <div className="flex flex-col">
                  <h4 className="font-heading text-sm font-bold text-foreground leading-tight">
                    {game.title}
                  </h4>
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                    {game.subtitle}
                  </span>
                </div>
                
                <button
                  className="w-full py-2.5 rounded-xl text-white text-[11px] font-bold uppercase tracking-wider transition-all duration-200 active:scale-95 shadow-lg shadow-primary/10"
                  style={{
                    background: `linear-gradient(135deg, ${game.color}, ${game.darkColor})`,
                  }}
                >
                  Play Now
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </main>

      <BottomNav />
    </div>
  )
}

export default function GamesPage() {
  return (
    <WalletProvider>
      <UserProvider>
        <GamesContent />
      </UserProvider>
    </WalletProvider>
  )
}
