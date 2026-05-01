'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { TopAppBar } from '@/components/top-app-bar'
import { BottomNav } from '@/components/bottom-nav'
import { WalletProvider, useWallet } from '@/lib/wallet-context'
import { UserProvider } from '@/lib/user-context'

const quickAmounts = [100, 500, 1000, 5000]

const paymentMethods = [
  { id: 'upi',    icon: 'qr_code_2',        title: 'UPI Transfer', subtitle: 'Instant • 0% Fee', color: '#F97316' },
  { id: 'card',   icon: 'credit_card',       title: 'Debit/Credit', subtitle: 'Visa, Mastercard', color: '#7C3AED' },
  { id: 'bank',   icon: 'account_balance',   title: 'Net Banking',  subtitle: 'All Major Banks',  color: '#2563EB' },
  { id: 'crypto', icon: 'currency_bitcoin',  title: 'Crypto Pay',   subtitle: 'BTC, USDT, ETH',  color: '#16A34A' },
]

function WalletContent() {
  const router = useRouter()
  const { balance, transactions } = useWallet()
  const [selectedAmount, setSelectedAmount] = useState(1000)

  const recentTxs = [
    { type: 'deposit', method: 'UPI',  amount: 500,  time: 'Today, 02:45 PM',     status: 'success' },
    { type: 'deposit', method: 'Card', amount: 1000, time: 'Today, 11:20 AM',     status: 'pending' },
    { type: 'deposit', method: 'UPI',  amount: 2500, time: 'Yesterday, 09:15 PM', status: 'success' },
  ]

  const displayTxs = transactions.length > 0
    ? transactions.slice(0, 3).map(tx => ({
        type: tx.type,
        method: tx.game || 'Wallet',
        amount: tx.amount,
        time: new Date(tx.date).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }),
        status: 'success',
      }))
    : recentTxs

  return (
    <div className="w-full min-h-screen bg-background pb-nav">
      <TopAppBar />
      <BottomNav />

      <main className="pt-20 px-page space-y-5">
        {/* Promotional Banner */}
        <img
          src="/assets/banner/wallet.webp"
          alt="Wallet Promo Banner"
          className="w-full h-auto object-contain rounded-2xl"
        />

        {/* Balance Card */}
        <div className="rounded-2xl overflow-hidden">
          {/* Orange header band */}
          <div className="bg-primary px-5 pt-5 pb-6">
            <p className="text-[11px] font-bold uppercase tracking-widest text-white/70 mb-1">Total Balance</p>
            <div className="flex items-end gap-1.5 mb-3">
              <span className="text-white/80 text-2xl font-bold font-heading">₹</span>
              <h2 className="text-5xl font-heading font-bold tracking-tight text-white leading-none">
                {balance.toFixed(2)}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
              <span className="text-[11px] font-bold text-white/80 uppercase tracking-wider">Live Wallet</span>
            </div>
          </div>

          {/* Quick deposit chips */}
          <div className="bg-card border border-border border-t-0 rounded-b-2xl px-4 py-4">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">Quick Deposit</p>
            <div className="grid grid-cols-4 gap-2">
              {quickAmounts.map((amount) => (
                <motion.button
                  key={amount}
                  whileTap={{ scale: 0.93 }}
                  onClick={() => {
                    setSelectedAmount(amount)
                    router.push('/wallet/deposit')
                  }}
                  className={`py-2.5 rounded-xl font-bold text-sm transition-all border ${
                    selectedAmount === amount
                      ? 'bg-primary text-white border-primary'
                      : 'text-foreground border-border bg-background hover:border-primary/40'
                  }`}
                >
                  ₹{amount}
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        {/* Payment Methods */}
        <section>
          <div className="flex items-center gap-2 mb-3 px-1">
            <span className="material-symbols-outlined text-primary text-base">payments</span>
            <span className="section-label">Payment Methods</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {paymentMethods.map((method) => (
              <motion.div
                key={method.id}
                whileTap={{ scale: 0.96 }}
                onClick={() => router.push('/wallet/deposit')}
                className="p-4 rounded-2xl bg-card border border-border flex items-center gap-3 cursor-pointer hover:border-primary/30 transition-all"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: `${method.color}15` }}
                >
                  <span className="material-symbols-outlined text-xl" style={{ color: method.color }}>
                    {method.icon}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-foreground leading-tight truncate">{method.title}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{method.subtitle}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Recent Activity */}
        <section className="pb-4">
          <div className="flex justify-between items-center mb-3 px-1">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-base">history</span>
              <span className="section-label">Recent Activity</span>
            </div>
            <button className="text-primary text-[10px] font-bold uppercase tracking-widest">View All</button>
          </div>

          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            {displayTxs.map((tx, i) => {
              const isCredit = tx.type === 'deposit' || tx.type === 'win'
              const isPending = tx.status === 'pending'
              const amountColor = isPending ? '#D97706' : isCredit ? '#16A34A' : '#9CA3AF'

              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.07 }}
                  className="flex items-center justify-between px-4 py-3.5 border-b border-border last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: `${amountColor}15` }}
                    >
                      <span className="material-symbols-outlined text-base" style={{ color: amountColor }}>
                        {isPending ? 'hourglass_empty' : tx.type === 'withdraw' ? 'arrow_upward' : 'arrow_downward'}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-foreground capitalize">
                        {tx.type === 'bet' ? 'Bet' : tx.type === 'win' ? 'Win' : `${tx.type} via ${tx.method}`}
                      </p>
                      <p className="text-[10px] text-muted-foreground">{tx.time}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-sm" style={{ color: amountColor }}>
                      {tx.type === 'withdraw' || tx.type === 'bet' ? '-' : '+'}₹{Math.abs(tx.amount).toFixed(2)}
                    </p>
                    <span className="text-[9px] font-bold uppercase" style={{ color: amountColor }}>
                      {isPending ? 'Pending' : 'Success'}
                    </span>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </section>
      </main>
    </div>
  )
}

export default function WalletPage() {
  return (
    <WalletProvider>
      <UserProvider>
        <WalletContent />
      </UserProvider>
    </WalletProvider>
  )
}
