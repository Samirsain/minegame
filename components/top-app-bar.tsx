'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useWallet } from '@/lib/wallet-context'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { usePWAInstall } from '@/lib/pwa-install-context'

const MENU_ITEMS = [
  { label: 'Home',     icon: 'home',                   href: '/' },
  { label: 'Wallet',   icon: 'account_balance_wallet',  href: '/wallet' },
  { label: 'Profile',  icon: 'person',                  href: '/profile' },
  { label: 'Referral', icon: 'group_add',               href: '/referral' },
  { label: 'Register', icon: 'how_to_reg',              href: '/register' },
]

const GAME_ITEMS = [
  { label: 'Color Prediction', icon: 'palette',        href: '/games/color-prediction', color: '#2563EB' },
  { label: 'Aviator',          icon: 'flight_takeoff', href: '/games/aviator',          color: '#16A34A' },
  { label: 'Plinko',           icon: 'south',          href: '/games/plinko',           color: '#7C3AED' },
  { label: 'Ludo Dice',        icon: 'casino',         href: '/games/ludo-dice',        color: '#F97316' },
]

export function TopAppBar({ showBack = false }: { showBack?: boolean }) {
  const router = useRouter()
  const { balance } = useWallet()
  const { triggerInstall, isInstalled, isIOS, canInstall } = usePWAInstall()
  const [mounted, setMounted] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  useEffect(() => {
    if (drawerOpen) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [drawerOpen])

  return (
    <>
      {/* Outer fixed bar spans full width; inner div is constrained to app-shell width */}
      <header className="fixed top-0 left-0 right-0 z-50 flex justify-center bg-card/95 backdrop-blur-xl border-b border-border"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="w-full max-w-[448px] flex items-center justify-between h-16"
          style={{
            paddingLeft:  'max(16px, env(safe-area-inset-left, 16px))',
            paddingRight: 'max(16px, env(safe-area-inset-right, 16px))',
          }}
        >
        <div className="flex items-center gap-3">
          {showBack ? (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => router.back()}
              className="text-foreground p-2 rounded-xl hover:bg-secondary transition-colors"
            >
              <span className="material-symbols-outlined text-foreground">arrow_back</span>
            </motion.button>
          ) : (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setDrawerOpen(true)}
              className="text-foreground p-2 rounded-xl hover:bg-secondary transition-colors"
            >
              <span className="material-symbols-outlined text-foreground">menu</span>
            </motion.button>
          )}
          <Link href="/" className="flex items-center">
            <div className="h-8 flex items-center justify-center">
              <img src="/assets/logo-main.svg" alt="WinPay" className="h-full w-auto object-contain brightness-110 drop-shadow-sm" loading="eager" />
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {!isIOS && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                if (isInstalled) toast.success('App already installed!')
                else if (canInstall) triggerInstall()
                else toast.info('Install WinPay', { description: 'Tap browser menu → "Add to Home Screen"' })
              }}
              className="flex items-center gap-1.5 bg-secondary/50 hover:bg-secondary/80 text-foreground px-3 py-1.5 rounded-xl border border-border/50 backdrop-blur-md transition-all"
            >
              <span className="material-symbols-outlined text-primary text-base">download</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-foreground">App</span>
            </motion.button>
          )}

          <Link href="/wallet">
            <motion.div
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 px-3.5 py-1.5 rounded-xl cursor-pointer shadow-lg shadow-primary/20 transition-all border border-primary/20"
            >
              <span
                className="material-symbols-outlined text-white text-base"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                account_balance_wallet
              </span>
              <span className="font-heading font-semibold text-white text-sm tracking-tight">
                ₹{mounted ? balance.toFixed(2) : '0.00'}
              </span>
            </motion.div>
          </Link>
        </div>
        </div>
      </header>

      {/* Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]"
              onClick={() => setDrawerOpen(false)}
            />

            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 280 }}
              className="fixed top-0 left-0 bottom-0 w-[280px] bg-card/98 backdrop-blur-2xl z-[70] flex flex-col border-r border-border/50 shadow-2xl"
            >
              {/* Drawer Header */}
              <div className="p-5 pb-4 border-b border-border/50 bg-gradient-to-b from-secondary/30 to-transparent">
                <div className="flex items-center justify-between mb-5">
                  <div className="h-7 flex items-center">
                    <img src="/assets/logo-main.svg" alt="WinPay" className="h-full w-auto object-contain brightness-110" loading="eager" />
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.85 }}
                    onClick={() => setDrawerOpen(false)}
                    className="text-muted-foreground p-1.5 rounded-xl hover:bg-secondary transition-colors"
                  >
                    <span className="material-symbols-outlined text-lg text-foreground">close</span>
                  </motion.button>
                </div>

                {/* Wallet balance */}
                <Link href="/wallet" onClick={() => setDrawerOpen(false)}>
                  <motion.div
                    whileTap={{ scale: 0.97 }}
                    className="p-3.5 flex items-center gap-3 rounded-2xl bg-primary cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                      <span className="material-symbols-outlined text-white text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
                        account_balance_wallet
                      </span>
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-widest text-white/70">Balance</div>
                      <div className="font-heading font-bold text-white text-xl tracking-tight">
                        ₹{mounted ? balance.toFixed(2) : '0.00'}
                      </div>
                    </div>
                  </motion.div>
                </Link>
              </div>

              {/* Menu Items */}
              <div className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
                <div className="text-[10px] font-bold text-muted-foreground tracking-widest uppercase px-3 mb-2 mt-1">Navigation</div>
                {MENU_ITEMS.map((item) => (
                  <Link key={item.href} href={item.href} onClick={() => setDrawerOpen(false)}>
                    <motion.div
                      whileTap={{ scale: 0.97 }}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-secondary active:bg-secondary transition-all group"
                    >
                      <span
                        className="material-symbols-outlined text-muted-foreground group-hover:text-primary transition-colors"
                        style={{ fontVariationSettings: "'FILL' 1", fontSize: '20px' }}
                      >
                        {item.icon}
                      </span>
                      <span className="text-sm font-semibold text-foreground">
                        {item.label}
                      </span>
                    </motion.div>
                  </Link>
                ))}

                <div className="h-px bg-border my-3 mx-3" />

                <div className="text-[10px] font-bold text-muted-foreground tracking-widest uppercase px-3 mb-2">Games</div>
                {GAME_ITEMS.map((item) => (
                  <Link key={item.href} href={item.href} onClick={() => setDrawerOpen(false)}>
                    <motion.div
                      whileTap={{ scale: 0.97 }}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-secondary transition-all group"
                    >
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: `${item.color}15` }}
                      >
                        <span
                          className="material-symbols-outlined"
                          style={{ fontSize: '16px', color: item.color }}
                        >
                          {item.icon}
                        </span>
                      </div>
                      <span className="text-sm font-semibold text-foreground">
                        {item.label}
                      </span>
                    </motion.div>
                  </Link>
                ))}
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-border">
                <div className="text-[10px] text-muted-foreground text-center font-semibold tracking-wider">
                  WinPay • Play Responsibly
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
