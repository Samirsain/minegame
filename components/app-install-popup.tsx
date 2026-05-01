'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Download, X, Smartphone } from 'lucide-react'
import { usePWAInstall } from '@/lib/pwa-install-context'
import { toast } from 'sonner'

export function AppInstallPopup() {
  const pathname = usePathname()
  const [show, setShow] = useState(false)
  const { isInstalled, isIOS, canInstall, triggerInstall } = usePWAInstall()
  useEffect(() => {
    const isDismissed = localStorage.getItem('app-install-dismissed')

    // If iOS, already installed, or user dismissed it, don't show the popup
    if (isIOS || isInstalled || isDismissed) return

    // Do NOT show the popup on Desktop or browsers where we can't trigger the native install dialog
    if (!canInstall) return

    // Show popup after delay
    const timer = setTimeout(() => setShow(true), 3000)
    return () => clearTimeout(timer)
  }, [isInstalled, canInstall, isIOS])

  const handleInstall = async () => {
    if (canInstall) {
      await triggerInstall()
      setShow(false)
    } else {
      toast.info('Install WinPay', { description: 'Tap the browser menu then "Add to Home Screen"' })
      setShow(false)
    }
  }

  const handleDismiss = () => {
    localStorage.setItem('app-install-dismissed', 'true')
    setShow(false)
  }

  if (pathname !== '/') return null

  return (
    <>
      {/* Main Install Popup */}
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="fixed bottom-24 left-4 right-4 z-[100] flex justify-center pointer-events-none"
          >
            <div className="w-full max-w-sm bg-[#1a1917]/98 backdrop-blur-2xl border border-white/10 rounded-3xl p-5 shadow-2xl pointer-events-auto relative overflow-hidden">
              {/* Ambient glow */}
              <div className="absolute -top-12 -right-12 w-36 h-36 bg-gradient-to-br from-orange-500/25 to-amber-400/15 blur-3xl rounded-full pointer-events-none" />
              <div className="absolute -bottom-8 -left-8 w-28 h-28 bg-gradient-to-tr from-emerald-500/15 to-teal-400/10 blur-2xl rounded-full pointer-events-none" />

              {/* Close button */}
              <button
                onClick={handleDismiss}
                className="absolute top-3 right-3 text-white/40 hover:text-white transition-colors bg-white/5 hover:bg-white/10 rounded-full p-1.5 z-10"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-4">
                {/* App icon */}
                <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-amber-500 rounded-2xl flex flex-shrink-0 items-center justify-center shadow-lg shadow-orange-500/20 border border-white/20">
                  <Smartphone className="w-7 h-7 text-white" />
                </div>
                <div className="flex-1 pr-6">
                  <h3 className="text-white font-heading font-bold tracking-tight leading-tight text-[15px]">
                    Install WinPay
                  </h3>
                  <p className="text-[11px] text-white/50 font-medium mt-0.5 leading-snug">
                    Add to home screen for instant access & faster gameplay
                  </p>
                </div>
              </div>

              <Button
                onClick={handleInstall}
                className="w-full mt-4 h-12 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-white rounded-xl font-bold uppercase tracking-widest text-sm transition-all active:scale-[0.98] shadow-lg shadow-orange-500/20 border-0"
              >
                <Download className="w-4 h-4 mr-2" />
                Install Now
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </>
  )
}
