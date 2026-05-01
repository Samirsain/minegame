'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { Check, ArrowRight } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useUser } from '@/lib/user-context'

const games = [
  {
    id: 'aviator',
    title: 'Aviator',
    description: 'Cash out before it flies away',
    tagline: 'Unlimited Multiplier',
    color: '#10b981',
    href: '/games/aviator',
    image: '/girl-playing-aviator-flight-game.jpg'
  },
  {
    id: 'color-prediction',
    title: 'Color Prediction',
    description: 'Predict the winning color',
    tagline: '3x Instant Win',
    color: '#06b6d4',
    href: '/games/color-prediction',
    image: '/girl-predicting-color-prediction-game.jpg'
  },
  {
    id: 'ludo-dice',
    title: 'Ludo Dice',
    description: 'Roll your way to victory',
    tagline: 'Roll & Multiply',
    color: '#fbbf24',
    href: '/games/ludo-dice',
    image: '/girl-playing-ludo-dice-golden-theme.jpg'
  },
  {
    id: 'ball-lottery',
    title: 'Ball Lottery',
    description: 'Pick your lucky number and win big',
    tagline: 'Win up to 9x',
    color: '#8b5cf6',
    href: '/games/plinko',
    image: '/girl-playing-plinko-game-high-graphics.jpg'
  },
]

export function GameGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6 max-w-6xl mx-auto">
      {games.map((game) => (
        <GameCard key={game.id} game={game} />
      ))}
    </div>
  )
}

function GameCard({ game }: { game: typeof games[0] }) {
  const [isHovered, setIsHovered] = useState(false)
  const [activeUsers, setActiveUsers] = useState(0)
  const router = useRouter()
  const { user } = useUser()

  const isRegistered = user?.isRegistered || false

  useEffect(() => {
    setActiveUsers(10000 + Math.floor(Math.random() * 15000))
    
    const interval = setInterval(() => {
      setActiveUsers(prev => {
        const change = Math.floor(Math.random() * 300) - 150
        const newValue = prev + change
        return Math.max(10000, Math.min(25000, newValue))
      })
    }, 3000)
    
    return () => clearInterval(interval)
  }, [])

  const handlePlayClick = (e: React.MouseEvent) => {
    e.preventDefault()
    if (!isRegistered) {
      router.push('/register')
    } else {
      router.push(game.href)
    }
  }

  const handleBannerClick = () => {
    router.push('/wallet/withdraw')
  }

  return (
    <>
      {game.id === 'aviator' && (
        <div 
          onClick={handleBannerClick}
          className="relative w-full h-[50px] rounded-xl overflow-hidden mb-2 cursor-pointer hover:scale-[1.02] transition-transform duration-300"
          style={{
            background: 'linear-gradient(135deg, #1a0a0a 0%, #2d1515 50%, #1a0a0a 100%)',
            boxShadow: '0 0 30px rgba(220, 38, 38, 0.5), inset 0 0 40px rgba(220, 38, 38, 0.2)'
          }}
        >
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-1/2 left-1/4 w-8 h-8 rounded-full border-4 border-yellow-500 border-dashed animate-spin-slow" />
            <div className="absolute top-1/2 right-1/4 w-6 h-6 rounded-full border-3 border-red-500 border-dashed animate-spin-slow" 
                 style={{ animationDirection: 'reverse', animationDuration: '4s' }} />
          </div>
          
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-500/30 to-transparent animate-shimmer" 
               style={{ backgroundSize: '200% 100%', animationDuration: '3s' }} />
          
          <div className="absolute inset-0 flex items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center shadow-lg shadow-yellow-500/50 animate-pulse"
                   style={{ border: '2px solid #fbbf24' }}>
                <span className="text-sm font-bold text-black">₹</span>
              </div>
              <div className="hidden sm:block w-1 h-8 bg-gradient-to-b from-red-600 to-yellow-500 rounded-full" />
            </div>

            <div className="flex flex-col items-center">
              <span className="text-lg sm:text-xl font-bold tracking-widest"
                    style={{ 
                      background: 'linear-gradient(135deg, #fbbf24, #f59e0b, #dc2626)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      textShadow: '0 0 20px rgba(251, 191, 36, 0.5)',
                      filter: 'drop-shadow(0 0 10px rgba(251, 191, 36, 0.8))'
                    }}>
                100% WITHDRAW
              </span>
              <span className="text-xs sm:text-sm font-bold text-green-400 animate-pulse">
                Instant & Guaranteed
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden sm:block w-1 h-8 bg-gradient-to-b from-yellow-500 to-red-600 rounded-full" />
              <div className="relative">
                <ArrowRight className="w-6 h-6 text-yellow-400 animate-pulse" strokeWidth={3} />
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-400 rounded-full animate-ping" />
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-yellow-500 to-transparent animate-shimmer" 
               style={{ backgroundSize: '200% 100%' }} />
        </div>
      )}
      
      <Link 
        href={game.href}
        className="group relative h-[280px] sm:h-[320px] md:h-[350px] rounded-2xl overflow-hidden glossy hover:scale-[1.02] transition-all duration-500 cursor-pointer"
        style={{
          boxShadow: `0 0 40px ${game.color}40, inset 0 0 60px ${game.color}20`
        }}
      >
        <div className="absolute inset-0 overflow-hidden">
          <img 
            src={game.image || "/placeholder.svg"}
            alt={game.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div 
            className="absolute inset-0"
            style={{
              background: `linear-gradient(to top, 
                hsl(var(--background)) 0%, 
                ${game.color}30 40%,
                transparent 70%)`
            }}
          />
        </div>

        {isHovered && (
          <>
            <div 
              className="absolute top-10 left-10 w-2 h-2 rounded-full animate-float"
              style={{ 
                background: game.color,
                boxShadow: `0 0 20px ${game.color}`,
                animationDelay: '0s'
              }}
            />
            <div 
              className="absolute top-20 right-20 w-3 h-3 rounded-full animate-float"
              style={{ 
                background: game.color,
                boxShadow: `0 0 20px ${game.color}`,
                animationDelay: '0.5s'
              }}
            />
            <div 
              className="absolute bottom-32 left-16 w-2 h-2 rounded-full animate-float"
              style={{ 
                background: game.color,
                boxShadow: `0 0 20px ${game.color}`,
                animationDelay: '1s'
              }}
            />
          </>
        )}

        <div className="absolute top-4 right-4 z-10">
          <div 
            className="glossy px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-2"
            style={{
              background: `linear-gradient(135deg, ${game.color}60, ${game.color}30)`,
              boxShadow: `0 0 20px ${game.color}80`
            }}
          >
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <Check className="w-3 h-3 text-green-500" />
            </div>
            <span>{activeUsers} Active</span>
          </div>
        </div>

        <div className="absolute top-4 left-4 z-10">
          <div 
            className="glossy px-4 py-2 rounded-lg text-sm font-bold"
            style={{
              background: `linear-gradient(135deg, ${game.color}60, ${game.color}30)`,
              boxShadow: `0 0 20px ${game.color}80`
            }}
          >
            {game.tagline}
          </div>
        </div>

        <div className="relative h-full flex flex-col items-center justify-end p-6 text-center">
          <div 
            className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 rounded-full opacity-0 group-hover:opacity-30 blur-3xl transition-all duration-500 animate-pulse-glow"
            style={{ background: game.color }}
          />
          
          <h3 
            className="text-3xl md:text-4xl font-bold mb-2 relative transition-all duration-300 group-hover:scale-110"
            style={{
              textShadow: `0 0 30px ${game.color}, 0 0 60px ${game.color}`,
              color: 'white'
            }}
          >
            {game.title}
          </h3>
          
          <p className="text-gray-200 text-base mb-4 relative">
            {game.description}
          </p>
          
          <button 
            onClick={handlePlayClick}
            className="glossy px-8 py-3 rounded-xl font-bold text-base relative overflow-hidden group/btn hover:scale-105 transition-all duration-300"
            style={{
              boxShadow: `0 0 20px ${game.color}60, 0 4px 15px rgba(0,0,0,0.3)`
            }}
          >
            <div 
              className="absolute inset-0 opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300 animate-shimmer"
              style={{
                background: `linear-gradient(90deg, 
                  transparent 0%, 
                  ${game.color}60 50%, 
                  transparent 100%)`,
                backgroundSize: '200% 100%'
              }}
            />
            <span className="relative z-10 text-white flex items-center justify-center gap-2">
              Play Now <ArrowRight className="w-4 h-4" />
            </span>
          </button>
        </div>

        <div 
          className="absolute top-4 right-4 w-24 h-24 rounded-full opacity-40 blur-2xl group-hover:opacity-60 transition-opacity duration-500"
          style={{ background: game.color }}
        />
        
        <div 
          className="absolute bottom-4 left-4 w-20 h-20 rounded-full opacity-30 blur-xl group-hover:opacity-50 transition-opacity duration-500"
          style={{ background: game.color }}
        />
      </Link>

    </>
  )
}
