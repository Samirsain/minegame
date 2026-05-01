'use client'

import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react'

interface Transaction {
  id: string
  _id?: string
  type: 'deposit' | 'withdraw' | 'bet' | 'win' | 'referral_bonus' | 'registration_bonus' | 'refund'
  amount: number
  date: Date
  createdAt?: string
  game?: string
  status?: 'completed' | 'pending' | 'failed'
  profit?: number
  utrNumber?: string
  paymentMethod?: 'upi' | 'bank'
  upiId?: string
  accountDetails?: string
  note?: string
}

interface WalletContextType {
  balance: number
  totalProfit: number
  pendingBetAmount: number
  hasDeposited: boolean
  transactions: Transaction[]
  refreshWallet: () => Promise<void>
  addFunds: (amount: number) => void // Kept for legacy/testing temporarily
  withdrawFunds: (amount: number, method: 'upi' | 'bank', details: string, utrNumber?: string) => Promise<boolean>
  placeBet: (amount: number, game?: string) => boolean
  winBet: (amount: number, game?: string) => void
  clearPendingBet: () => void
  addTransaction: (transaction: Omit<Transaction, 'id' | 'date'>) => void // Kept for legacy/testing
}

const WalletContext = createContext<WalletContextType | undefined>(undefined)

export function WalletProvider({ children }: { children: ReactNode }) {
  const [balance, setBalance] = useState(0)
  const [totalProfit, setTotalProfit] = useState(0)
  const [pendingBetAmount, setPendingBetAmount] = useState(0)
  const [hasDeposited, setHasDeposited] = useState(false)
  const [transactions, setTransactions] = useState<Transaction[]>([])

  const refreshWallet = useCallback(async () => {
    try {
      const res = await fetch('/api/wallet/balance')
      if (res.ok) {
        const data = await res.json()
        setBalance(data.balance || 0)
        setTotalProfit(data.totalProfit || 0)
        setHasDeposited(data.hasDeposited || false)
        
        // Map DB transactions to local interface
        const formattedTxs = (data.transactions || []).map((t: any) => ({
          ...t,
          id: t._id || Math.random().toString(36).substr(2, 9),
          date: new Date(t.createdAt || Date.now())
        }))
        setTransactions(formattedTxs)
      } else {
        // Fallback to local storage if API fails or user is not logged in
        const storedBalance = localStorage.getItem('wallet-balance')
        const storedProfit = localStorage.getItem('wallet-profit')
        const storedDeposit = localStorage.getItem('has-deposited')
        if (storedBalance) setBalance(parseFloat(storedBalance))
        if (storedProfit) setTotalProfit(parseFloat(storedProfit))
        if (storedDeposit === 'true') setHasDeposited(true)
      }
    } catch (e) {
      console.error('Failed to refresh wallet', e)
    }
  }, [])

  useEffect(() => {
    refreshWallet()

    // Listen for custom wallet-update events
    const handleUpdate = () => {
      refreshWallet()
    }
    window.addEventListener('wallet-update', handleUpdate)
    
    // Also refresh when tab becomes visible (e.g. coming back from payment gateway)
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshWallet()
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      window.removeEventListener('wallet-update', handleUpdate)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [refreshWallet])

  // NOTE: Below are local fast-path functions for gameplay
  // Real implementation should send these events to backend via API (e.g., game-engine)
  // For now, we update local state and eventually we need real API endpoints for placing/winning bets.
  
  useEffect(() => {
    // Sync to local storage as fallback/cache
    localStorage.setItem('wallet-balance', balance.toString())
    localStorage.setItem('wallet-profit', totalProfit.toString())
  }, [balance, totalProfit])

  const addTransaction = useCallback((transaction: Omit<Transaction, 'id' | 'date'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: Math.random().toString(36).substr(2, 9),
      date: new Date(),
    }
    setTransactions(prev => [newTransaction, ...prev])
  }, [])

  const addFunds = useCallback((amount: number) => {
    setBalance(prev => prev + amount)
    if (!hasDeposited) {
      setHasDeposited(true)
    }
    addTransaction({ type: 'deposit', amount, status: 'completed' })
  }, [hasDeposited, addTransaction])

  const withdrawFunds = async (amount: number, method: 'upi' | 'bank', details: string, utrNumber?: string) => {
    if (balance >= amount) {
      try {
        const res = await fetch('/api/withdrawals', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount, method, upiId: method === 'upi' ? details : undefined, accountDetails: method === 'bank' ? details : undefined })
        })
        
        if (res.ok) {
          await refreshWallet() // Pull updated balance
          return true
        } else {
          const errText = await res.text()
          console.error('Withdrawal failed', errText)
          return false
        }
      } catch (error) {
        console.error('Withdrawal error', error)
        return false
      }
    }
    return false
  }

  const placeBet = useCallback((amount: number, game?: string) => {
    if (balance >= amount) {
      // Optimistic UI Update
      setBalance(prev => prev - amount)
      setPendingBetAmount(amount)
      addTransaction({ type: 'bet', amount, game, status: 'completed' })
      
      // Async DB Sync
      fetch('/api/wallet/game-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'bet', amount, game })
      }).catch(err => console.error('Failed to sync bet', err))
      
      return true
    }
    return false
  }, [balance, addTransaction])

  const clearPendingBet = useCallback(() => {
    setPendingBetAmount(0)
  }, [])

  const winBet = useCallback((amount: number, game?: string) => {
    const profit = amount - (transactions.find(t => t.type === 'bet')?.amount || 0)
    // Optimistic UI Update
    setBalance(prev => prev + amount)
    setTotalProfit(prev => Math.min(prev + profit, 1000))
    addTransaction({ type: 'win', amount, game, status: 'completed', profit })
    
    // Async DB Sync
    fetch('/api/wallet/game-action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'win', amount, game, profit })
    }).catch(err => console.error('Failed to sync win', err))
  }, [addTransaction, transactions])

  return (
    <WalletContext.Provider value={{ balance, totalProfit, pendingBetAmount, hasDeposited, transactions, refreshWallet, addFunds, withdrawFunds, placeBet, winBet, clearPendingBet, addTransaction }}>
      {children}
    </WalletContext.Provider>
  )
}

export function useWallet() {
  const context = useContext(WalletContext)
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider')
  }
  return context
}
