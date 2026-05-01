'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Wallet, Plus, Minus, TrendingUp, History, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { useWallet } from '@/lib/wallet-context'
import { useRouter } from 'next/navigation'
import { NumberTicker } from '@/components/ui/number-ticker'
import { motion } from 'framer-motion'

interface Transaction {
  id: string
  type: 'deposit' | 'withdraw' | 'bet' | 'win'
  amount: number
  date: Date
  game?: string
  status?: 'completed' | 'pending'
}

export function WalletDashboard() {
  const { balance, transactions: contextTransactions } = useWallet()
  const router = useRouter()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  
  useEffect(() => {
    if (contextTransactions && contextTransactions.length > 0) {
      setTransactions(contextTransactions)
    } else {
      setTransactions([
        { id: '1', type: 'deposit', amount: 500, date: new Date(Date.now() - 86400000), status: 'completed' },
        { id: '2', type: 'bet', amount: 50, date: new Date(Date.now() - 43200000), game: 'Plinko', status: 'completed' },
        { id: '3', type: 'win', amount: 150, date: new Date(Date.now() - 21600000), game: 'Plinko', status: 'completed' },
        { id: '4', type: 'deposit', amount: 500, date: new Date(Date.now() - 10800000), status: 'completed' },
      ])
    }
  }, [contextTransactions])
  
  const deposits = transactions.filter(t => t.type === 'deposit')
  const withdrawals = transactions.filter(t => t.type === 'withdraw')

  return (
    <div className="space-y-5">
      {/* Balance Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-8 text-center rounded-3xl relative overflow-hidden border border-accent-gold/8"
        style={{
          background: 'linear-gradient(145deg, rgba(36,34,32,0.9), rgba(26,24,22,0.95))',
          boxShadow: '0 8px 40px rgba(0,0,0,0.4)',
        }}
      >
        <div className="absolute -right-12 -top-12 w-48 h-48 bg-accent-gold/5 rounded-full blur-[64px]" />
        <div className="absolute -left-12 -bottom-12 w-48 h-48 bg-primary/4 rounded-full blur-[64px]" />

        <div className="relative z-10 flex items-center justify-center gap-3 mb-3">
          <Wallet className="w-6 h-6 text-accent-gold" />
          <h2 className="text-lg font-heading font-bold text-foreground tracking-tight">Current Balance</h2>
        </div>
        <div className="relative z-10 text-5xl font-heading font-bold mb-3 text-foreground tracking-tight">
          ₹<NumberTicker value={balance} />
        </div>
        <div className="relative z-10 flex items-center justify-center gap-2">
          <div className="px-3 py-1 bg-success-green/8 border border-success-green/15 rounded-full flex items-center gap-1.5">
            <TrendingUp className="w-3 h-3 text-success-green" />
            <span className="text-[10px] text-success-green font-bold uppercase">Available to play</span>
          </div>
        </div>
      </motion.div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => router.push('/wallet/deposit')}
          className="rounded-2xl py-5 flex flex-col items-center justify-center gap-2 border border-outline/10 transition-all"
          style={{ background: 'linear-gradient(145deg, rgba(36,34,32,0.7), rgba(26,24,22,0.8))' }}
        >
          <div className="w-10 h-10 rounded-xl bg-success-green/10 flex items-center justify-center">
            <Plus className="w-5 h-5 text-success-green" />
          </div>
          <span className="font-heading font-bold text-sm text-foreground tracking-tight">Add Funds</span>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => router.push('/wallet/withdraw')}
          className="rounded-2xl py-5 flex flex-col items-center justify-center gap-2 border border-outline/10 transition-all"
          style={{ background: 'linear-gradient(145deg, rgba(36,34,32,0.7), rgba(26,24,22,0.8))' }}
        >
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Minus className="w-5 h-5 text-primary" />
          </div>
          <span className="font-heading font-bold text-sm text-foreground tracking-tight">Withdraw</span>
        </motion.button>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-surface rounded-2xl p-1 mb-4 h-11 border border-outline/10">
          <TabsTrigger value="all" className="rounded-xl h-full data-[state=active]:bg-primary data-[state=active]:text-white font-bold text-xs transition-all">All</TabsTrigger>
          <TabsTrigger value="deposits" className="rounded-xl h-full data-[state=active]:bg-success-green data-[state=active]:text-white font-bold text-xs transition-all">Deposits</TabsTrigger>
          <TabsTrigger value="withdrawals" className="rounded-xl h-full data-[state=active]:bg-foreground data-[state=active]:text-background font-bold text-xs transition-all">Withdraws</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-0">
          <div className="rounded-2xl overflow-hidden border border-outline/10" style={{ background: 'linear-gradient(145deg, rgba(36,34,32,0.7), rgba(26,24,22,0.8))' }}>
            <div className="p-3.5 border-b border-outline/10 flex items-center gap-2">
              <History className="w-4 h-4 text-primary" />
              <h3 className="font-heading font-bold text-sm text-foreground">Recent Transactions</h3>
            </div>
            <div className="max-h-[400px] overflow-y-auto no-scrollbar">
              {transactions.map((t) => {
                const isPositive = t.type === 'deposit' || t.type === 'win'
                const Icon = t.type === 'deposit' ? ArrowUpRight : t.type === 'withdraw' ? ArrowDownRight : TrendingUp
                return (
                  <div key={t.id} className="p-3.5 border-b border-outline/5 last:border-0 flex items-center justify-between hover:bg-surface/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isPositive ? 'bg-success-green/10' : 'bg-primary/8'}`}>
                        <Icon className={`w-4 h-4 ${isPositive ? 'text-success-green' : 'text-primary'}`} />
                      </div>
                      <div>
                        <p className="font-bold text-xs text-foreground capitalize">{t.type === 'bet' || t.type === 'win' ? t.game : t.type}</p>
                        <p className="text-[10px] text-text-muted font-semibold">
                          {t.date.toLocaleDateString()} {t.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold text-sm font-heading ${isPositive ? 'text-success-green' : 'text-foreground'}`}>
                        {isPositive ? '+' : '-'}₹{t.amount.toFixed(2)}
                      </p>
                      {t.status && (
                        <p className="text-[9px] text-text-muted uppercase tracking-wider font-bold">{t.status}</p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="deposits" className="mt-0">
          <div className="rounded-2xl overflow-hidden border border-outline/10" style={{ background: 'linear-gradient(145deg, rgba(36,34,32,0.7), rgba(26,24,22,0.8))' }}>
            <div className="p-3.5 border-b border-outline/10 flex items-center gap-2">
              <ArrowUpRight className="w-4 h-4 text-success-green" />
              <h3 className="font-heading font-bold text-sm text-foreground">Deposits</h3>
            </div>
            <div className="max-h-[400px] overflow-y-auto no-scrollbar">
              {deposits.length > 0 ? deposits.map((tx) => (
                <div key={tx.id} className="p-3.5 border-b border-outline/5 last:border-0 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-success-green/10 flex items-center justify-center">
                      <ArrowUpRight className="w-4 h-4 text-success-green" />
                    </div>
                    <div>
                      <p className="font-bold text-xs text-foreground">Deposit</p>
                      <p className="text-[10px] text-text-muted font-semibold">
                        {tx.date.toLocaleDateString()} {tx.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  <p className="font-bold text-sm text-success-green font-heading">+₹{tx.amount.toFixed(2)}</p>
                </div>
              )) : <div className="text-center text-text-muted py-8 text-sm font-bold">No deposits yet</div>}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="withdrawals" className="mt-0">
          <div className="rounded-2xl overflow-hidden border border-outline/10" style={{ background: 'linear-gradient(145deg, rgba(36,34,32,0.7), rgba(26,24,22,0.8))' }}>
            <div className="p-3.5 border-b border-outline/10 flex items-center gap-2">
              <ArrowDownRight className="w-4 h-4 text-primary" />
              <h3 className="font-heading font-bold text-sm text-foreground">Withdrawals</h3>
            </div>
            <div className="max-h-[400px] overflow-y-auto no-scrollbar">
              {withdrawals.length > 0 ? withdrawals.map((tx) => (
                <div key={tx.id} className="p-3.5 border-b border-outline/5 last:border-0 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-primary/8 flex items-center justify-center">
                      <ArrowDownRight className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-bold text-xs text-foreground">Withdrawal</p>
                      <p className="text-[10px] text-text-muted font-semibold">
                        {tx.date.toLocaleDateString()} {tx.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sm text-foreground font-heading">-₹{tx.amount.toFixed(2)}</p>
                    <p className="text-[9px] text-text-muted uppercase tracking-wider font-bold">{tx.status || 'Completed'}</p>
                  </div>
                </div>
              )) : <div className="text-center text-text-muted py-8 text-sm font-bold">No withdrawals yet</div>}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
