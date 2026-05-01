'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { ReactNode } from 'react'

export function AnimatedList({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <AnimatePresence>
        {children}
      </AnimatePresence>
    </div>
  )
}

export function AnimatedListItem({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 300, damping: 24, delay }}
    >
      {children}
    </motion.div>
  )
}
