'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Gift } from 'lucide-react'

interface RegistrationBonusBadgeProps {
  isVisible: boolean
  onComplete: () => void
  bonusAmount?: number
}

export function RegistrationBonusBadge({ isVisible, onComplete, bonusAmount = 225 }: RegistrationBonusBadgeProps) {
  useEffect(() => {
    if (isVisible) {
      // Auto close after 4 seconds
      const timer = setTimeout(() => {
        onComplete()
      }, 4000)
      return () => clearTimeout(timer)
    }
  }, [isVisible, onComplete])

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md px-4"
        >
          {/* Main Card Container */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ 
              scale: 1, 
              opacity: 1, 
              y: 0,
            }}
            exit={{ scale: 0.8, opacity: 0, y: -20 }}
            transition={{ 
              type: 'spring', 
              stiffness: 400, 
              damping: 25 
            }}
            className="relative w-full max-w-[320px]"
          >
            {/* Background Glow */}
            <div className="absolute inset-0 rounded-[32px] bg-primary/40 blur-3xl scale-110 animate-pulse pointer-events-none" />
            
            {/* Premium Light Card */}
            <div className="relative bg-card border-[3px] border-primary/20 rounded-[32px] p-8 shadow-2xl flex flex-col items-center justify-center overflow-hidden">
              
              {/* Confetti / Decor Background */}
              <div className="absolute inset-0 pointer-events-none opacity-40">
                <div className="absolute top-4 left-6 w-3 h-3 rounded-full bg-brand-green/30" />
                <div className="absolute bottom-8 right-6 w-4 h-4 rounded-full bg-primary/20" />
                <div className="absolute top-12 right-8 w-3 h-3 rotate-45 bg-accent-gold/40" />
                <div className="absolute bottom-6 left-8 w-2 h-2 rotate-12 bg-primary/30" />
              </div>

              {/* Icon Container */}
              <motion.div 
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className="w-20 h-20 bg-gradient-to-br from-primary to-orange-500 rounded-3xl mb-4 flex items-center justify-center shadow-[0_8px_24px_rgba(249,115,22,0.4)] relative"
              >
                <div className="absolute inset-0 bg-white/20 rounded-3xl" />
                <Gift className="w-10 h-10 text-white drop-shadow-md" strokeWidth={2.5} />
                <Sparkles className="absolute -top-3 -right-3 w-8 h-8 text-accent-gold drop-shadow-sm animate-pulse" />
              </motion.div>
              
              <div className="text-xs font-bold text-muted-foreground uppercase tracking-[0.2em] mb-2">
                Welcome Bonus
              </div>

              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: [1, 1.1, 1] }}
                transition={{
                  duration: 0.8,
                  repeat: Infinity,
                  repeatDelay: 3
                }}
                className="text-5xl font-black text-foreground mb-4 drop-shadow-sm flex items-start"
              >
                <span className="text-2xl mt-1 text-primary mr-1">₹</span>
                {bonusAmount}
              </motion.div>

              <div className="text-[10px] font-bold text-brand-green bg-brand-green-soft border border-brand-green/20 px-4 py-1.5 rounded-full uppercase tracking-wider">
                Successfully Added to Wallet
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
