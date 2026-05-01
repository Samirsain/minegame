'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'

const navItems = [
  { href: '/',         icon: 'grid_view',              label: 'Home' },
  { href: '/games',    icon: 'casino',                 label: 'Games' },
  { href: '/referral', icon: 'group_add',              label: 'Refer' },
  { href: '/wallet',   icon: 'account_balance_wallet', label: 'Wallet' },
  { href: '/profile',  icon: 'person',                 label: 'Profile' },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    /* Full-width fixed bar that centres the pill within the app-shell */
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pointer-events-none">
      <div
        className="w-full max-w-[448px] pointer-events-auto"
        style={{
          paddingLeft:   'max(12px, env(safe-area-inset-left, 12px))',
          paddingRight:  'max(12px, env(safe-area-inset-right, 12px))',
          paddingBottom: 'max(12px, env(safe-area-inset-bottom, 12px))',
        }}
      >
        <div className="flex justify-around items-center px-1 py-1.5 bg-card border border-border rounded-[24px] shadow-[0_-1px_16px_rgba(249,115,22,0.08)]">
          {navItems.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href)

            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative flex flex-col items-center justify-center w-14 h-12"
              >
                {isActive && (
                  <motion.div
                    layoutId="bottom-nav-pill"
                    className="absolute inset-0 rounded-2xl -z-10"
                    style={{
                      background: 'rgba(249, 115, 22, 0.10)',
                      border: '1.5px solid rgba(249, 115, 22, 0.20)',
                    }}
                    transition={{ type: 'spring', bounce: 0.15, duration: 0.5 }}
                  />
                )}

                <motion.span
                  whileTap={{ scale: 0.8 }}
                  className="material-symbols-outlined transition-colors duration-300"
                  style={{
                    color: isActive ? '#F97316' : '#9CA3AF',
                    fontVariationSettings: isActive ? "'FILL' 1, 'wght' 600" : "'FILL' 0, 'wght' 400",
                    fontSize: '22px',
                  }}
                >
                  {item.icon}
                </motion.span>

                <span
                  className="text-[9px] font-bold mt-0.5 transition-colors duration-300 tracking-wide"
                  style={{ color: isActive ? '#F97316' : '#9CA3AF' }}
                >
                  {item.label}
                </span>

                {isActive && (
                  <motion.div
                    layoutId="bottom-nav-dot"
                    className="absolute -top-0.5 w-1 h-1 rounded-full bg-primary"
                    transition={{ type: 'spring', bounce: 0.3 }}
                  />
                )}
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
