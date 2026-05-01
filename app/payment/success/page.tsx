'use client'

import { useEffect, useState, useRef } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { CheckCircle2, Home, Wallet, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Suspense } from 'react'

import { useWallet } from '@/lib/wallet-context'

function SuccessContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { addFunds } = useWallet()
  const [credited, setCredited] = useState(false)
  const [orderInfo, setOrderInfo] = useState<{
    orderId: string
    amount: number
  } | null>(null)
  const processedRef = useRef(false)

  useEffect(() => {
    // Prevent double processing on React strict mode
    if (processedRef.current) return
    processedRef.current = true

    // Get order info from URL params (set by return_url)
    const orderSn = searchParams.get('order_sn')
    const amountParam = searchParams.get('amount')

    // Also check localStorage for the pending order
    let pendingOrder: any = null
    try {
      const stored = localStorage.getItem('lgpay-pending-order')
      if (stored) {
        pendingOrder = JSON.parse(stored)
      }
    } catch {}

    // Determine amount — prefer URL param, fallback to localStorage
    const amount = amountParam
      ? parseFloat(amountParam)
      : pendingOrder?.amount || 0

    const orderId = orderSn || pendingOrder?.orderId || 'N/A'

    if (amount <= 0) {
      setOrderInfo({ orderId, amount: 0 })
      return
    }

    setOrderInfo({ orderId, amount })

    // Check if this order was already credited (prevent double-credit on refresh)
    const creditedOrders = JSON.parse(localStorage.getItem('lgpay-credited-orders') || '[]')
    if (creditedOrders.includes(orderId)) {
      setCredited(true)
      return
    }

    // Use the WalletContext to properly add funds and update global state
    try {
      if (amount > 0) {
        addFunds(amount)
        
        // Mark this order as credited to prevent double-credit
        creditedOrders.push(orderId)
        localStorage.setItem('lgpay-credited-orders', JSON.stringify(creditedOrders))

        // Clean up pending order
        localStorage.removeItem('lgpay-pending-order')

        setCredited(true)
      }
    } catch (err) {
      console.error('[Success] Error crediting wallet:', err)
    }
  }, [searchParams])

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="max-w-md w-full glass-card rounded-3xl p-8 text-center space-y-6 border border-glass-border"
      >
        {/* Success Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="flex justify-center"
        >
          <div className="relative">
            <div className="bg-green-500/20 p-5 rounded-full">
              <CheckCircle2 className="h-14 w-14 text-green-400" />
            </div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="absolute -top-1 -right-1"
            >
              <Sparkles className="h-6 w-6 text-yellow-400" />
            </motion.div>
          </div>
        </motion.div>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-2"
        >
          <h1 className="text-3xl font-bold neon-glow">Payment Successful!</h1>
          <p className="text-slate-400">
            Your funds have been added to your wallet
          </p>
        </motion.div>

        {/* Amount & Order Details */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white/5 rounded-2xl p-5 space-y-4 border border-white/10"
        >
          {orderInfo && orderInfo.amount > 0 && (
            <div className="text-center pb-3 border-b border-white/10">
              <p className="text-sm text-slate-400 mb-1">Amount Deposited</p>
              <p className="text-4xl font-bold text-green-400">
                +₹{orderInfo.amount.toLocaleString('en-IN')}
              </p>
            </div>
          )}
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500">Order ID</span>
            <span className="text-white font-mono text-xs">
              {orderInfo?.orderId || 'N/A'}
            </span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500">Status</span>
            <span className="text-green-400 font-semibold flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {credited ? 'Credited' : 'Completed'}
            </span>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="space-y-3 pt-2"
        >
          <Button
            asChild
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 py-6 rounded-xl font-bold text-base"
          >
            <Link href="/wallet">
              <Wallet className="mr-2 h-5 w-5" />
              View Wallet
            </Link>
          </Button>

          <Button
            variant="ghost"
            asChild
            className="w-full text-slate-400 hover:text-white hover:bg-white/5 py-6 rounded-xl"
          >
            <Link href="/">
              <Home className="mr-2 h-5 w-5" />
              Back to Games
            </Link>
          </Button>
        </motion.div>
      </motion.div>
    </div>
  )
}

export default function SuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="animate-spin h-10 w-10 border-4 border-green-500 border-t-transparent rounded-full mx-auto" />
            <p className="text-slate-400">Processing payment...</p>
          </div>
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  )
}
