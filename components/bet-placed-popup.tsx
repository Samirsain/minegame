'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'

interface BetPlacedPopupProps {
  isOpen: boolean
  betAmount: number
  onClose?: () => void
}

export function BetPlacedPopup({ isOpen, betAmount, onClose }: BetPlacedPopupProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: -50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: 50 }}
            transition={{ type: 'spring', damping: 15, stiffness: 200 }}
            className="pointer-events-auto"
          >
            <div className="glass p-8 rounded-2xl border border-green-500/50 bg-gradient-to-br from-green-500/20 to-emerald-500/10 shadow-2xl text-center"
              style={{
                boxShadow: '0 0 40px rgba(16, 185, 129, 0.4)',
              }}
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: 'spring', damping: 12 }}
                className="flex justify-center mb-4"
              >
                <CheckCircle2 className="w-16 h-16 text-green-400" />
              </motion.div>

              <h3 className="text-2xl font-bold text-green-400 mb-2">Bet Placed!</h3>
              <p className="text-lg text-white mb-4">
                Amount: <span className="font-bold text-green-300">₹{betAmount}</span>
              </p>
              <p className="text-sm text-gray-300">
                Good luck! Your bet has been confirmed.
              </p>
            </div>
          </motion.div>

          {/* Auto-close after 2 seconds */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2 }}
            onAnimationComplete={() => {
              if (onClose) {
                setTimeout(onClose, 500)
              }
            }}
          />
        </div>
      )}
    </AnimatePresence>
  )
}
