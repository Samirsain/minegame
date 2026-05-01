'use client'

import { useState } from 'react'
import { useUser } from '@/lib/user-context'
import { useWallet } from '@/lib/wallet-context'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

const profileAvatars = [
  '/gaming-avatar-cyberpunk-male.jpg',
  '/gaming-avatar-neon-female.jpg',
  '/gaming-avatar-futuristic-male.jpg',
  '/gaming-avatar-tech-female.jpg',
  '/gaming-avatar-digital-male.jpg'
]

export function ProfileDashboard() {
  const { user, logout } = useUser()
  const { transactions } = useWallet()
  const router = useRouter()
  const [selectedAvatar] = useState(user.avatar || profileAvatars[Math.floor(Math.random() * profileAvatars.length)])

  const gamesPlayed = transactions.filter(t => t.type === 'bet').length
  const winCount = transactions.filter(t => t.type === 'win').length

  const stats = [
    { icon: 'sports_esports', label: 'Games', value: gamesPlayed, color: '#F97316' }, // Orange
    { icon: 'emoji_events', label: 'Wins', value: winCount, color: '#D97706' }, // Gold
    { icon: 'trending_up', label: 'Win Rate', value: `${gamesPlayed > 0 ? ((winCount / gamesPlayed) * 100).toFixed(0) : 0}%`, color: '#16A34A' }, // Green
  ]

  return (
    <div className="space-y-5">
      {/* Profile Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[24px] p-5 relative overflow-hidden bg-card border border-border shadow-[0_4px_24px_rgba(249,115,22,0.06)]"
      >
        <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 rounded-full blur-[60px]" />
        
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Avatar */}
            <div className="relative">
              <Avatar className="w-16 h-16 rounded-[18px] border-2 border-primary/20 shadow-sm">
                <AvatarImage src={selectedAvatar || '/placeholder.svg'} alt={user.name} className="object-cover" />
                <AvatarFallback className="bg-secondary text-foreground text-xl font-heading rounded-[18px]">
                  {user.name?.slice(0, 2).toUpperCase() || 'P1'}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-lg bg-primary flex items-center justify-center shadow-md">
                <span className="material-symbols-outlined text-white text-[12px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  verified
                </span>
              </div>
            </div>

            {/* Name & Info */}
            <div className="flex flex-col justify-center">
              <h2 className="text-xl font-heading font-bold text-foreground tracking-tight mb-0.5">{user.name || 'User'}</h2>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">ID: {user.mobile || '1234567890'}</span>
                <span className="w-1 h-1 rounded-full bg-brand-green animate-pulse" />
              </div>
            </div>
          </div>

          {/* Logout Button */}
          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={async () => {
              await logout()
            }}
            className="w-10 h-10 rounded-full bg-secondary border border-border flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
          >
            <span className="material-symbols-outlined text-lg">logout</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => router.push('/wallet/deposit')}
          className="py-3.5 rounded-xl flex items-center justify-center gap-2 font-bold transition-all bg-primary text-white shadow-[0_4px_16px_rgba(249,115,22,0.25)]"
        >
          <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>add_circle</span>
          Deposit
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => router.push('/wallet/withdraw')}
          className="py-3.5 rounded-xl flex items-center justify-center gap-2 font-bold transition-all bg-card border border-border text-foreground hover:border-primary/40 shadow-sm"
        >
          <span className="material-symbols-outlined text-lg text-primary">account_balance_wallet</span>
          Withdraw
        </motion.button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08 }}
            whileTap={{ scale: 0.96 }}
            className="rounded-2xl p-4 flex flex-col items-center gap-2 border border-border bg-card shadow-sm"
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: `${stat.color}15` }}
            >
              <span className="material-symbols-outlined text-xl" style={{ color: stat.color, fontVariationSettings: "'FILL' 1" }}>
                {stat.icon}
              </span>
            </div>
            <span className="text-xl font-heading font-bold text-foreground tracking-tight leading-none mt-1">{stat.value}</span>
            <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest text-center">
              {stat.label}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Transaction History */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-heading text-sm font-semibold text-foreground flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-base" style={{ fontVariationSettings: "'FILL' 1" }}>
              history
            </span>
            Transaction History
          </h3>
          <span className="text-[10px] font-bold text-primary uppercase tracking-widest cursor-pointer">View All</span>
        </div>

        {transactions.length === 0 ? (
          <div className="rounded-2xl p-8 text-center border border-border bg-card">
            <span className="material-symbols-outlined text-4xl text-muted-foreground mb-2">receipt_long</span>
            <p className="text-sm font-semibold text-foreground">No transactions yet</p>
            <p className="text-[11px] text-muted-foreground mt-1">Start playing to see your history</p>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            {transactions.slice(0, 5).map((transaction, index) => {
              const isCredit = transaction.type === 'deposit' || transaction.type === 'win'
              const amountColor = isCredit ? '#16A34A' : '#F97316'

              return (
                <motion.div
                  key={transaction.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="px-4 py-3.5 flex items-center justify-between border-b border-border last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: `${amountColor}15` }}
                    >
                      <span
                        className="material-symbols-outlined text-[18px]"
                        style={{ color: amountColor, fontVariationSettings: "'FILL' 1" }}
                      >
                        {transaction.type === 'win' ? 'emoji_events' : transaction.type === 'deposit' ? 'south_west' : transaction.type === 'withdraw' ? 'north_east' : 'casino'}
                      </span>
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-foreground capitalize">{transaction.type}</div>
                      <div className="text-[10px] text-muted-foreground">{transaction.game || 'Wallet'}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className="font-bold text-sm"
                      style={{ color: amountColor }}
                    >
                      {isCredit ? '+' : '-'}₹{Math.abs(transaction.amount).toFixed(2)}
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
