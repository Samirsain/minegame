'use client'

import { motion } from 'framer-motion'
import { MessageCircle } from 'lucide-react'

export function FloatingAction() {
  const handleWhatsApp = () => {
    window.open('https://wa.me/9178887WC6FW', '_blank')
  }

  return (
    <div className="fixed bottom-24 right-4 z-40 flex flex-col gap-3">
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={handleWhatsApp}
        className="w-14 h-14 rounded-full bg-[#25D366] text-white shadow-2xl shadow-green-500/30 flex items-center justify-center border border-white/20"
      >
        <MessageCircle className="w-7 h-7" />
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white animate-pulse" />
      </motion.button>
    </div>
  )
}
