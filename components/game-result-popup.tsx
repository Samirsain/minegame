'use client'

import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export interface GameResultPopupProps {
  isOpen: boolean
  result: 'win' | 'loss' | 'placed' | null
  betAmount: number
  winAmount?: number
  message?: string
  onClose: () => void
  // kept for API compat
  winningNumber?: number
  winningColor?: string
  selectedNumbers?: number[]
  selectedColor?: string
  topStyle?: string | number
  zIndex?: number
}

const CONFIG = {
  win: {
    icon: '🎉',
    label: 'You Won!',
    accent: '#16a34a',
    bg: 'rgba(22,163,74,0.96)',
    duration: 2800,
  },
  loss: {
    icon: '💔',
    label: 'Better Luck!',
    accent: '#dc2626',
    bg: 'rgba(220,38,38,0.96)',
    duration: 2500,
  },
  placed: {
    icon: '🎲',
    label: 'Bet Placed!',
    accent: '#d97706',
    bg: 'rgba(217,119,6,0.96)',
    duration: 1600,
  },
}

export function GameResultPopup({
  isOpen,
  result,
  betAmount,
  winAmount = 0,
  message,
  onClose,
  topStyle,
  zIndex,
}: GameResultPopupProps) {
  const cfg = result ? CONFIG[result] : null

  // Auto-dismiss
  useEffect(() => {
    if (!isOpen || !cfg) return
    const t = setTimeout(onClose, cfg.duration)
    return () => clearTimeout(t)
  }, [isOpen, result])

  if (!result || !cfg) return null

  const amount    = result === 'win' ? winAmount : betAmount
  const amountStr = result === 'win'
    ? `+₹${amount.toFixed(2)}`
    : result === 'loss'
    ? `-₹${amount.toFixed(2)}`
    : `₹${amount.toFixed(2)}`

  return (
    <AnimatePresence>
      {isOpen && (
        /* Notification drops from top — like iOS push notification */
        <motion.div
          key={`${result}-${amount}`}
          initial={{ opacity: 0, y: -110, x: '-50%' }}
          animate={{ opacity: 1, y: 0,    x: '-50%' }}
          exit={{    opacity: 0, y: -110,  x: '-50%' }}
          transition={{
            enter: { type: 'spring', stiffness: 340, damping: 28 },
            exit:  { duration: 0.22, ease: 'easeIn' },
          }}
          onClick={onClose}
          style={{
            position: 'fixed',
            top: topStyle ?? 'max(12px, env(safe-area-inset-top, 12px))',
            left: '50%',
            zIndex: zIndex ?? 9999,
            width: 'min(420px, calc(100vw - 24px))',
            cursor: 'pointer',
          }}
        >
          {/* Card */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '11px 14px',
              borderRadius: 18,
              background: cfg.bg,
              boxShadow: `0 8px 40px ${cfg.accent}55, 0 2px 8px rgba(0,0,0,0.18)`,
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              border: `1px solid rgba(255,255,255,0.18)`,
            }}
          >
            {/* Emoji icon */}
            <span style={{ fontSize: 28, lineHeight: 1, flexShrink: 0 }}>
              {cfg.icon}
            </span>

            {/* Labels */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                color: '#fff',
                fontWeight: 800,
                fontSize: 14,
                lineHeight: 1.25,
                fontFamily: "'Outfit', 'Plus Jakarta Sans', sans-serif",
                letterSpacing: '0.01em',
              }}>
                {message || cfg.label}
              </div>
              {result !== 'placed' && (
                <div style={{
                  color: 'rgba(255,255,255,0.72)',
                  fontSize: 11,
                  fontWeight: 600,
                  marginTop: 2,
                  fontFamily: "'Outfit', sans-serif",
                }}>
                  {result === 'win' ? `Bet: ₹${betAmount.toFixed(2)}` : `Lost: ₹${betAmount.toFixed(2)}`}
                </div>
              )}
            </div>

            {/* Amount pill */}
            <div style={{
              background: 'rgba(0,0,0,0.22)',
              borderRadius: 12,
              padding: '5px 11px',
              flexShrink: 0,
            }}>
              <span style={{
                color: '#fff',
                fontWeight: 900,
                fontSize: 15,
                fontFamily: "'Outfit', 'Plus Jakarta Sans', sans-serif",
                letterSpacing: '-0.01em',
              }}>
                {amountStr}
              </span>
            </div>
          </div>

          {/* Shrinking progress bar */}
          <motion.div
            initial={{ scaleX: 1    }}
            animate={{ scaleX: 0    }}
            transition={{ duration: cfg.duration / 1000, ease: 'linear' }}
            style={{
              height: 3,
              borderRadius: '0 0 18px 18px',
              background: 'rgba(255,255,255,0.40)',
              transformOrigin: 'left',
              marginTop: 0,
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
