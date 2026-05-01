'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { motion } from 'framer-motion'

// Pages that don't require authentication
const PUBLIC_PATHS = ['/register', '/login', '/admin', '/payment', '/wallet']

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [isChecking, setIsChecking] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    const isPublicPage = PUBLIC_PATHS.some((path) => pathname.startsWith(path))

    if (isPublicPage) {
      setIsChecking(false)
      setIsAuthenticated(true)
      return
    }

    const isLoggedIn = localStorage.getItem('user-registered') === 'true'

    if (!isLoggedIn) {
      // Not logged in — redirect to register
      router.replace('/register')
      return
    }

    setIsAuthenticated(true)
    setIsChecking(false)
  }, [pathname, router])

  // Show loading state while checking auth
  if (isChecking && !PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <img src="/assets/logo-main.svg" alt="WinPay" className="h-16 w-auto object-contain brightness-110 drop-shadow-sm" />
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-6 h-6 border-2 border-white/10 border-t-primary rounded-full"
          />
        </motion.div>
      </div>
    )
  }

  if (!isAuthenticated && !PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    return null
  }

  return <>{children}</>
}
