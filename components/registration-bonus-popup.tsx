'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Gift, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface RegistrationBonusPopupProps {
  isOpen: boolean
  onClose: () => void
  bonusAmount?: number
}

export function RegistrationBonusPopup({ isOpen, onClose, bonusAmount = 225 }: RegistrationBonusPopupProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="relative w-full max-w-md rounded-2xl overflow-hidden glass-card neon-border"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-white/70 hover:text-white" />
            </button>

            {/* Background gradient */}
            <div className="absolute inset-0 bg-gradient-to-b from-purple-600/40 via-background to-background" />

            {/* Animated background effects */}
            <div className="absolute top-0 left-1/4 w-32 h-32 bg-purple-500/30 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-0 right-1/4 w-40 h-40 bg-amber-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '0.5s' }} />

            <div className="relative p-8 md:p-10">
              {/* Header with bonus icon */}
              <div className="flex justify-center mb-6">
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="relative"
                >
                  <div className="w-20 h-20 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 flex items-center justify-center text-3xl shadow-2xl shadow-amber-500/50">
                    <Gift className="w-10 h-10 text-white" />
                  </div>
                  {/* Sparkle animation */}
                  <div className="absolute -top-2 -right-2 w-4 h-4 bg-yellow-300 rounded-full animate-pulse" />
                  <div className="absolute -bottom-2 -left-2 w-3 h-3 bg-yellow-400 rounded-full animate-pulse" style={{ animationDelay: '0.3s' }} />
                </motion.div>
              </div>

              {/* Congratulations text */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-center mb-6"
              >
                <h2 className="text-3xl md:text-4xl font-bold mb-2 neon-glow text-white">
                  Congratulations!
                </h2>
                <p className="text-white/80 text-base md:text-lg">
                  You've successfully registered
                </p>
              </motion.div>

              {/* Bonus amount display */}
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="mb-8"
              >
                <div className="relative p-6 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 border-2 border-amber-500/50 backdrop-blur-md">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-white/70 text-sm md:text-base">Welcome Bonus</span>
                    <Zap className="w-5 h-5 text-yellow-400" />
                  </div>
                  <div className="text-5xl md:text-6xl font-bold text-transparent bg-gradient-to-r from-amber-300 to-orange-400 bg-clip-text">
                    ₹{bonusAmount}
                  </div>
                  <p className="text-white/60 text-xs md:text-sm mt-2">
                    Added to your account instantly
                  </p>
                </div>
              </motion.div>

              {/* Feature highlights */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="space-y-3 mb-8"
              >
                {[
                  'Start playing any game immediately',
                  'No wagering requirements',
                  'Refer friends and earn more'
                ].map((feature, i) => (
                  <div key={i} className="flex items-center gap-3 glass p-3 rounded-lg hover:neon-border transition-all">
                    <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                      <div className="w-2 h-2 bg-green-400 rounded-full" />
                    </div>
                    <span className="text-white/80 text-sm md:text-base">{feature}</span>
                  </div>
                ))}
              </motion.div>

              {/* Action buttons */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex gap-3"
              >
                <Button
                  onClick={onClose}
                  className="flex-1 glossy hover:neon-border bg-gradient-to-r from-primary to-secondary text-white font-bold py-2 md:py-3 rounded-lg transition-all hover:scale-105"
                >
                  Start Playing
                </Button>
                <Button
                  onClick={onClose}
                  variant="outline"
                  className="flex-1 glossy hover:neon-border text-white py-2 md:py-3 rounded-lg"
                >
                  Later
                </Button>
              </motion.div>

              {/* Footer message */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-center text-white/50 text-xs md:text-sm mt-6"
              >
                Use bonus on any game. Refer friends to earn ₹50,000 monthly!
              </motion.p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
