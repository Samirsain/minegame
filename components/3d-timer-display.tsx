'use client'

import { motion } from 'framer-motion'

export function Timer3DDisplay({ seconds, size = 'large' }: { seconds: number; size?: 'large' | 'medium' }) {
  const isLarge = size === 'large'
  
  return (
    <motion.div
      animate={{
        scale: seconds <= 5 ? [1, 1.1, 1] : 1,
      }}
      transition={{
        duration: 0.5,
        repeat: seconds <= 5 ? Infinity : 0,
      }}
      className="relative"
      style={{
        transformStyle: 'preserve-3d',
        perspective: '1000px',
      }}
    >
      {/* 3D shadow layers */}
      <div 
        className={`absolute inset-0 rounded-2xl ${isLarge ? 'blur-xl' : 'blur-lg'}`}
        style={{
          background: 'radial-gradient(circle, rgba(34, 211, 238, 0.6), transparent 70%)',
          transform: 'translateZ(-20px)',
        }}
      />
      <div 
        className={`absolute inset-0 rounded-2xl ${isLarge ? 'blur-md' : 'blur-sm'}`}
        style={{
          background: 'radial-gradient(circle, rgba(168, 85, 247, 0.4), transparent 70%)',
          transform: 'translateZ(-10px)',
        }}
      />
      
      {/* Main timer display */}
      <div
        className={`relative ${isLarge ? 'w-32 h-32' : 'w-20 h-20'} rounded-2xl flex items-center justify-center`}
        style={{
          background: 'linear-gradient(135deg, rgba(34, 211, 238, 0.3), rgba(168, 85, 247, 0.3))',
          backdropFilter: 'blur(20px)',
          border: '2px solid rgba(34, 211, 238, 0.5)',
          boxShadow: `
            0 0 40px rgba(34, 211, 238, 0.5),
            inset 0 0 30px rgba(34, 211, 238, 0.2),
            0 10px 40px rgba(0, 0, 0, 0.5)
          `,
          transform: 'translateZ(0)',
        }}
      >
        <div className={`${isLarge ? 'text-6xl' : 'text-3xl'} font-bold text-white`}
          style={{
            textShadow: `
              0 0 20px rgba(34, 211, 238, 1),
              0 0 40px rgba(34, 211, 238, 0.8),
              2px 2px 4px rgba(0, 0, 0, 0.8)
            `,
          }}
        >
          {seconds}
        </div>
        <div className={`absolute ${isLarge ? 'bottom-3' : 'bottom-1'} ${isLarge ? 'text-xs' : 'text-[10px]'} font-bold text-cyan-300`}>
          seconds
        </div>
      </div>
      
      {/* Rotating ring effect */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        className={`absolute inset-0 rounded-2xl`}
        style={{
          border: '3px solid transparent',
          borderTopColor: 'rgba(34, 211, 238, 0.8)',
          borderRightColor: 'rgba(168, 85, 247, 0.6)',
        }}
      />
    </motion.div>
  )
}
