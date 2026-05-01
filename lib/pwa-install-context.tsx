'use client'

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

interface PWAInstallContextValue {
  canInstall: boolean      // true = Android native prompt available
  isInstalled: boolean     // true = already running as standalone
  isIOS: boolean           // true = iOS Safari
  triggerInstall: () => Promise<void>
}

const PWAInstallContext = createContext<PWAInstallContextValue>({
  canInstall: false,
  isInstalled: false,
  isIOS: false,
  triggerInstall: async () => {},
})

export function PWAInstallProvider({ children }: { children: ReactNode }) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isInstalled, setIsInstalled] = useState(false)
  const [isIOS, setIsIOS] = useState(false)

  useEffect(() => {
    // Detect iOS
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream
    setIsIOS(ios)

    // Detect standalone (already installed)
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as any).standalone === true
    setIsInstalled(standalone)

    // Capture the native Android/Chrome install prompt
    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }

    window.addEventListener('beforeinstallprompt', handler)

    // Listen for successful install
    window.addEventListener('appinstalled', () => {
      setIsInstalled(true)
      setDeferredPrompt(null)
    })

    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const triggerInstall = useCallback(async () => {
    if (isInstalled) {
      // Already installed — just toast (caller handles this)
      return
    }

    if (deferredPrompt) {
      // ✅ Android/Chrome — native "Add to Home Screen" dialog
      await deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === 'accepted') {
        setDeferredPrompt(null)
        localStorage.setItem('app-install-dismissed', 'true')
      }
    }
    // iOS and fallback handled by caller using isIOS flag
  }, [deferredPrompt, isInstalled])

  return (
    <PWAInstallContext.Provider
      value={{
        canInstall: !!deferredPrompt,
        isInstalled,
        isIOS,
        triggerInstall,
      }}
    >
      {children}
    </PWAInstallContext.Provider>
  )
}

export const usePWAInstall = () => useContext(PWAInstallContext)
