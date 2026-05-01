'use client'

import { Wallet, ArrowUpFromLine, ArrowLeft, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useUser } from '@/lib/user-context'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export function Header() {
  const [balance, setBalance] = useState(1000)
  const [isRegistered, setIsRegistered] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const [showWalletModal, setShowWalletModal] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const { user } = useUser()
  
  const isOnGamePage = pathname.includes('/games/')
  
  useEffect(() => {
    setIsMounted(true)
    try {
      const registered = localStorage.getItem('user-registered')
      setIsRegistered(registered === 'true')
      const storedBalance = localStorage.getItem('wallet-balance')
      if (storedBalance) setBalance(parseFloat(storedBalance))
    } catch (error) {
      console.error('[v0] localStorage access error:', error)
    }
  }, [])

  useEffect(() => {
    const handleWalletUpdate = () => {
      try {
        const storedBalance = localStorage.getItem('wallet-balance')
        if (storedBalance) setBalance(parseFloat(storedBalance))
      } catch (error) {
        console.error('[v0] wallet update error:', error)
      }
    }
    window.addEventListener('wallet-update', handleWalletUpdate)
    return () => window.removeEventListener('wallet-update', handleWalletUpdate)
  }, [])

  if (!isMounted) {
    return (
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-xl border-b border-primary/8">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-[#E55A2B] flex items-center justify-center">
                <span className="text-white font-bold text-xs">A</span>
              </div>
              <span className="text-lg font-heading font-bold">AREA<span className="text-primary">025</span></span>
            </Link>
            <div className="h-10 w-40 bg-surface rounded-2xl animate-pulse" />
          </div>
        </div>
      </header>
    )
  }

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-xl border-b border-primary/8">
        <div className="container mx-auto px-3 py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {isOnGamePage && (
                <Button
                  variant="outline"
                  size="icon"
                  className="rounded-xl border-outline/20 hover:border-primary/20 transition-all w-9 h-9 bg-transparent"
                  onClick={() => router.back()}
                >
                  <ArrowLeft className="w-4 h-4" />
                </Button>
              )}
              <Link href="/" className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-[#E55A2B] flex items-center justify-center shadow-[0_2px_12px_rgba(255,107,53,0.3)]">
                  <span className="text-white font-bold text-xs font-heading">A</span>
                </div>
                <span className="text-lg font-heading font-bold hidden sm:block">AREA<span className="text-primary">025</span></span>
              </Link>
            </div>

            {!isRegistered ? (
              <Link href="/register">
                <Button className="bg-gradient-to-r from-primary to-[#E55A2B] text-white rounded-2xl text-xs px-4 py-2 font-bold shadow-[0_4px_16px_rgba(255,107,53,0.3)] hover:shadow-[0_6px_24px_rgba(255,107,53,0.4)] transition-all">
                  Register & Get ₹225 Free
                </Button>
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setShowWalletModal(true)}
                  className="bg-surface/80 px-3 py-2 rounded-2xl flex items-center gap-1.5 border border-accent-gold/10 hover:border-accent-gold/20 transition-all"
                >
                  <Wallet className="w-4 h-4 text-accent-gold" />
                  <span className="font-bold text-sm text-accent-gold font-heading">₹{balance.toFixed(2)}</span>
                  <Plus className="w-3 h-3 text-success-green" />
                </button>
                
                <Link href="/wallet/withdraw">
                  <Button className="bg-gradient-to-r from-primary to-[#E55A2B] text-white rounded-2xl h-9 px-3 text-xs font-bold shadow-[0_4px_12px_rgba(255,107,53,0.25)]">
                    <ArrowUpFromLine className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline ml-1">Withdraw</span>
                  </Button>
                </Link>
                
                <Link href="/profile">
                  <Button 
                    variant="outline" 
                    size="icon" 
                    className="rounded-2xl overflow-hidden w-10 h-10 p-0 ring-2 ring-primary/20 border-0 bg-transparent"
                  >
                    <img 
                      src={user.avatar || "/placeholder.svg"} 
                      alt={user.name}
                      className="w-full h-full object-cover"
                    />
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <Dialog open={showWalletModal} onOpenChange={setShowWalletModal}>
        <DialogContent className="rounded-3xl border border-outline/15 bg-surface max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-heading font-bold text-foreground">Wallet Actions</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 pt-3">
            <Link href="/wallet/deposit" onClick={() => setShowWalletModal(false)}>
              <Button className="w-full h-14 text-base rounded-2xl font-bold gap-3 bg-gradient-to-r from-success-green to-[#6AAD15] text-white shadow-[0_4px_16px_rgba(132,204,22,0.3)]">
                <Plus className="w-5 h-5" />
                Deposit Funds
              </Button>
            </Link>
            <Link href="/wallet/withdraw" onClick={() => setShowWalletModal(false)}>
              <Button className="w-full h-14 text-base rounded-2xl font-bold gap-3 bg-gradient-to-r from-primary to-[#E55A2B] text-white shadow-[0_4px_16px_rgba(255,107,53,0.3)] mt-3">
                <ArrowUpFromLine className="w-5 h-5" />
                Withdraw Funds
              </Button>
            </Link>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
