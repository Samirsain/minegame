'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { useWallet } from '@/lib/wallet-context'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertCircle } from 'lucide-react'

export function ProfitLimitWarning() {
  const { totalProfit } = useWallet()
  const [showWarning, setShowWarning] = useState(false)

  useEffect(() => {
    if (totalProfit >= 1000) {
      setShowWarning(true)
    }
  }, [totalProfit])

  return (
    <AnimatePresence>
      {showWarning && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-4 right-4 z-50"
        >
          <Card className="glossy p-4 border-2 border-yellow-500/50 bg-yellow-500/10">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-yellow-600">Profit Limit Reached!</h3>
                <p className="text-sm text-yellow-600/80">You've reached ₹1000 profit limit. Future bets will not generate additional profit.</p>
              </div>
            </div>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
