'use client'

import { motion } from 'framer-motion'

interface CountdownDisplayProps {
  seconds: number
  isVisible: boolean
}

export function CountdownDisplay({ seconds, isVisible }: CountdownDisplayProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5 }}
      animate={isVisible ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5 }}
      className="fixed bottom-8 right-8 z-40"
    >
      <motion.div
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 0.5, repeat: Infinity }}
        className="w-24 h-24 rounded-full flex items-center justify-center"
        style={{
          background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
          boxShadow: '0 0 40px rgba(239, 68, 68, 0.8)'
        }}
      >
        <div className="text-4xl font-bold text-white">
          {seconds}
        </div>
      </motion.div>
    </motion.div>
  )
}
