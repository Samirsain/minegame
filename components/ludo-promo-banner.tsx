'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import Image from 'next/image'

interface LudoPromoBannerProps {
  gameId?: string
}

export function LudoPromoBanner({ gameId }: LudoPromoBannerProps) {
  const [isOpen, setIsOpen] = useState(true)

  // Don't show banner on Ludo page itself
  if (gameId === 'ludo-dice') return null

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-20 left-0 right-0 z-40 px-4"
        >
          <div className="max-w-4xl mx-auto glass-card neon-border rounded-2xl overflow-hidden">
            <div className="relative p-4 md:p-6 bg-gradient-to-r from-pink-600/20 via-purple-600/20 to-pink-600/20">
              {/* Close button */}
              <button
                onClick={() => setIsOpen(false)}
                className="absolute top-3 right-3 p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-4 h-4 text-white/70 hover:text-white" />
              </button>

              <div className="flex flex-col md:flex-row items-center gap-4">
                {/* Left content */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-5 h-5 text-pink-400" />
                    <span className="text-sm font-bold text-pink-300">FEATURED GAME</span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-1">
                    Try Ludo Dice Now
                  </h3>
                  <p className="text-white/80 text-sm md:text-base mb-3 md:mb-0">
                    Roll the dice and win instant multipliers up to 50x. Fastest payout in the platform!
                  </p>
                </div>

                {/* Right button */}
                <Link href="/games/ludo-dice" className="w-full md:w-auto">
                  <Button
                    className="w-full glossy hover:neon-border bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold whitespace-nowrap"
                  >
                    Play Ludo Dice
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
