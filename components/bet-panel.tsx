'use client'

import { motion } from 'framer-motion'
import { Minus, Plus } from 'lucide-react'

interface BetPanelProps {
  betAmount: number
  balance: number
  disabled?: boolean
  onAdjust: (delta: number) => void
  onSetAmount: (amount: number) => void
  onAction: () => void
  actionLabel: string
  actionDisabled?: boolean
  actionColor?: 'gold' | 'green' | 'violet' | 'red'
  quickAmounts?: number[]
  children?: React.ReactNode
}

const ACTION_STYLES = {
  gold: {
    btn: 'from-[#ffddb4] via-[#f5a623] to-[#e09000]',
    shadow: '0 6px 0 #92580a, 0 12px 32px rgba(245,166,35,0.4)',
    text: '#291800',
  },
  green: {
    btn: 'from-[#00e676] via-[#00c853] to-[#009624]',
    shadow: '0 6px 0 #005a17, 0 12px 32px rgba(0,200,83,0.4)',
    text: '#001a08',
  },
  violet: {
    btn: 'from-[#b39ddb] via-[#7c4dff] to-[#4a148c]',
    shadow: '0 6px 0 #1a0078, 0 12px 32px rgba(124,77,255,0.4)',
    text: '#fff',
  },
  red: {
    btn: 'from-[#ff6e6e] via-[#ff2d78] to-[#b0003a]',
    shadow: '0 6px 0 #7a0025, 0 12px 32px rgba(255,45,120,0.4)',
    text: '#fff',
  },
}

export function BetPanel({
  betAmount,
  balance,
  disabled,
  onAdjust,
  onSetAmount,
  onAction,
  actionLabel,
  actionDisabled,
  actionColor = 'gold',
  quickAmounts = [10, 50, 100, 500],
  children,
}: BetPanelProps) {
  const style = ACTION_STYLES[actionColor]

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 bg-card/90 backdrop-blur-md border-t border-border pb-[max(16px,env(safe-area-inset-bottom))]"
    >
      <div className="max-w-[448px] mx-auto px-4 pt-3 space-y-3">
        {/* Extra slot (e.g. mines count, timer) */}
        {children}

        {/* Bet Amount Row */}
        <div
          className="flex items-center gap-2 rounded-2xl p-2 bg-secondary border border-border shadow-inner"
        >
          {/* Minus */}
          <motion.button
            whileTap={{ scale: 0.82, rotate: -12 }}
            onClick={() => onAdjust(-10)}
            disabled={disabled}
            className="h-11 w-11 rounded-xl flex items-center justify-center shrink-0 disabled:opacity-40 bg-background border border-border text-foreground shadow-sm hover:bg-muted"
          >
            <Minus className="h-5 w-5" />
          </motion.button>

          {/* Amount + label */}
          <div className="flex-1 flex flex-col items-center">
            <span className="text-[9px] font-bold tracking-[3px] uppercase mb-0.5 text-muted-foreground">
              Bet Amount
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-primary font-bold text-sm">₹</span>
              <span className="font-timer text-3xl font-extrabold text-foreground leading-none tracking-tight">
                {betAmount}
              </span>
            </div>
          </div>

          {/* Plus */}
          <motion.button
            whileTap={{ scale: 0.82, rotate: 12 }}
            onClick={() => onAdjust(10)}
            disabled={disabled}
            className="h-11 w-11 rounded-xl flex items-center justify-center shrink-0 disabled:opacity-40 bg-background border border-border text-foreground shadow-sm hover:bg-muted"
          >
            <Plus className="h-5 w-5" />
          </motion.button>
        </div>

        {/* Quick amounts */}
        <div className="grid grid-cols-4 gap-2">
          {quickAmounts.map((amt) => (
            <motion.button
              key={amt}
              whileTap={{ scale: 0.88 }}
              onClick={() => onSetAmount(amt)}
              disabled={disabled}
              className={`h-8 rounded-xl text-xs font-bold transition-all disabled:opacity-40 border shadow-sm ${
                betAmount === amt
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card text-muted-foreground border-border hover:bg-muted'
              }`}
            >
              ₹{amt}
            </motion.button>
          ))}
        </div>

        {/* CTA Button */}
        <motion.button
          whileTap={!actionDisabled ? { scale: 0.97, y: 4 } : {}}
          onClick={onAction}
          disabled={actionDisabled}
          className={`w-full h-14 rounded-2xl font-bold text-xl tracking-widest uppercase flex items-center justify-center transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-gradient-to-r font-heading ${style.btn}`}
          style={{
            color: style.text,
            boxShadow: actionDisabled ? 'none' : style.shadow,
            fontSize: 22,
            letterSpacing: 4,
          }}
        >
          {actionLabel}
        </motion.button>
      </div>
    </div>
  )
}
