'use client'

import { useSearchParams, useRouter } from 'next/navigation'
import { XCircle, Home, RefreshCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Suspense, useEffect } from 'react'

function FailedContent() {
  const searchParams = useSearchParams()
  const errorMsg = searchParams.get('error')

  useEffect(() => {
    // Clear pending order if payment failed
    try {
      localStorage.removeItem('lgpay-pending-order')
    } catch {}
  }, [])

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="max-w-md w-full glass-card rounded-3xl p-8 text-center space-y-6 border border-glass-border"
      >
        {/* Failed Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="flex justify-center"
        >
          <div className="bg-red-500/20 p-5 rounded-full">
            <XCircle className="h-14 w-14 text-red-500" />
          </div>
        </motion.div>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-2"
        >
          <h1 className="text-3xl font-bold neon-glow text-red-500">Payment Failed</h1>
          <p className="text-slate-400">
            {errorMsg ? decodeURIComponent(errorMsg) : 'Something went wrong while processing your payment. Your account has not been charged.'}
          </p>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-3 pt-4"
        >
          <Button
            asChild
            className="w-full bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 py-6 rounded-xl font-bold text-base shadow-lg shadow-red-500/20"
          >
            <Link href="/wallet/deposit">
              <RefreshCcw className="mr-2 h-5 w-5" />
              Try Again
            </Link>
          </Button>

          <Button
            variant="ghost"
            asChild
            className="w-full text-slate-400 hover:text-white hover:bg-white/5 py-6 rounded-xl"
          >
            <Link href="/">
              <Home className="mr-2 h-5 w-5" />
              Back to Home
            </Link>
          </Button>
        </motion.div>
      </motion.div>
    </div>
  )
}

export default function FailedPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="animate-spin h-10 w-10 border-4 border-red-500 border-t-transparent rounded-full mx-auto" />
            <p className="text-slate-400">Loading...</p>
          </div>
        </div>
      }
    >
      <FailedContent />
    </Suspense>
  )
}
