'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export function Confetti({ trigger, onComplete }: { trigger: boolean; onComplete?: () => void }) {
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; color: string; rotation: number }[]>([])

  useEffect(() => {
    if (trigger) {
      const colors = ['#FF4500', '#121212', '#00A86B', '#FFD700']
      const newParticles = Array.from({ length: 40 }).map((_, i) => ({
        id: i,
        x: (Math.random() - 0.5) * window.innerWidth,
        y: -window.innerHeight * 0.5 - Math.random() * window.innerHeight * 0.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
      }))
      setParticles(newParticles)

      const timer = setTimeout(() => {
        setParticles([])
        if (onComplete) onComplete()
      }, 3000)

      return () => clearTimeout(timer)
    }
  }, [trigger, onComplete])

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center overflow-hidden">
      <AnimatePresence>
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 0 }}
            animate={{
              opacity: [1, 1, 0],
              x: p.x,
              y: p.y,
              rotate: p.rotation + 360,
              scale: [0, 1.5, 1],
            }}
            transition={{ duration: 2.5 + Math.random(), ease: 'easeOut' }}
            className="absolute w-3 h-3 rounded-sm"
            style={{ backgroundColor: p.color }}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}
