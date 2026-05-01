'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useWallet } from '@/lib/wallet-context'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { WalletProvider } from '@/lib/wallet-context'
import { UserProvider } from '@/lib/user-context'

interface LiveWithdrawal {
  id: string; username: string; amount: number; time: Date
}

function WithdrawContent() {
  const router = useRouter()
  const { balance, withdrawFunds, hasDeposited, transactions } = useWallet()
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState<'upi' | 'bank'>('upi')
  const [upiId, setUpiId] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [ifscCode, setIfscCode] = useState('')
  const [showSuccess, setShowSuccess] = useState(false)
  const [showDepositRequired, setShowDepositRequired] = useState(false)
  const [liveWithdrawals, setLiveWithdrawals] = useState<LiveWithdrawal[]>([])

  const amounts = [300, 500, 1000, 2000, 5000, 10000]

  useEffect(() => {
    const names = ['Rajesh K.', 'Priya S.', 'Amit P.', 'Sneha M.', 'Vikram R.', 'Anjali T.', 'Ravi K.', 'Deepa N.']
    const gen = () => {
      const w: LiveWithdrawal = { id: Math.random().toString(), username: names[Math.floor(Math.random() * names.length)], amount: Math.floor(Math.random() * 5000) + 300, time: new Date() }
      setLiveWithdrawals(prev => [w, ...prev.slice(0, 9)])
    }
    Array.from({ length: 5 }).forEach(gen)
    const interval = setInterval(gen, Math.random() * 7000 + 8000)
    return () => clearInterval(interval)
  }, [])

  const handleWithdraw = async () => {
    if (!hasDeposited) { setShowDepositRequired(true); return }
    const withdrawAmount = parseFloat(amount)
    if (withdrawAmount < 300 || withdrawAmount > 50000) { toast.error('Amount must be ₹300 – ₹50,000'); return }
    if (balance < withdrawAmount) { toast.error('Insufficient Balance'); return }
    if (method === 'upi' && !upiId) { toast.error('Enter UPI ID'); return }
    if (method === 'bank' && (!accountNumber || !ifscCode)) { toast.error('Enter bank details'); return }

    try {
      const details = method === 'upi' ? upiId : `${accountNumber} ${ifscCode}`
      const success = await withdrawFunds(withdrawAmount, method, details)

      if (success) {
        setShowSuccess(true)
        toast.success(`₹${withdrawAmount} is being processed`)
        setTimeout(() => router.push('/wallet'), 2000)
      }
    } catch (err: any) { toast.error(err.message || 'Something went wrong') }
  }

  const withdrawalHistory = transactions.filter(t => t.type === 'withdraw')

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between px-page h-12 border-b border-border bg-card">
        <button onClick={() => router.back()} className="text-muted-foreground hover:text-foreground">
          <span className="material-symbols-outlined text-xl">arrow_back</span>
        </button>
        <span className="text-foreground font-heading font-bold text-base">Withdraw</span>
        <span className="text-muted-foreground/60 text-xs font-bold">History</span>
      </header>

      <main className="flex-1 pb-nav px-page space-y-3 pt-3">
        {/* Balance Card */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl p-5 relative overflow-hidden bg-primary shadow-lg shadow-primary/20">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="material-symbols-outlined text-primary-foreground/80 text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>account_balance_wallet</span>
            <span className="text-primary-foreground/80 text-xs font-semibold">Available Balance</span>
          </div>
          <span className="text-3xl font-bold text-primary-foreground font-heading">₹{balance.toFixed(2)}</span>
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/20 rounded-full" />
        </motion.div>

        {/* Deposit Required Warning */}
        {!hasDeposited && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="rounded-xl p-3 bg-amber-500/10 border border-amber-500/30 flex items-center gap-3">
            <span className="material-symbols-outlined text-amber-400 text-xl">warning</span>
            <div className="flex-1">
              <span className="text-amber-400 text-xs font-bold">Deposit ₹200+ first to withdraw</span>
            </div>
            <button onClick={() => router.push('/wallet/deposit')} className="px-3 py-1.5 rounded-lg bg-amber-500 text-white text-[10px] font-bold">Deposit</button>
          </motion.div>
        )}

        {/* Payment Method */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="rounded-2xl p-4 bg-card border border-border shadow-sm">

          <span className="text-muted-foreground text-[10px] font-bold uppercase tracking-wider mb-3 block">Withdrawal Method</span>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setMethod('upi')}
              className={`p-3 rounded-xl flex items-center justify-center gap-2 font-bold text-sm transition-all border ${method === 'upi' ? 'bg-primary/10 border-primary text-primary' : 'bg-secondary border-transparent text-muted-foreground hover:bg-muted'
                }`}>
              <span className="material-symbols-outlined text-lg">phone_android</span> UPI
            </button>
            <button onClick={() => setMethod('bank')}
              className={`p-3 rounded-xl flex items-center justify-center gap-2 font-bold text-sm transition-all border ${method === 'bank' ? 'bg-primary/10 border-primary text-primary' : 'bg-secondary border-transparent text-muted-foreground hover:bg-muted'
                }`}>
              <span className="material-symbols-outlined text-lg">account_balance</span> Bank
            </button>
          </div>
        </motion.div>

        {/* Payment Details */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="rounded-2xl p-4 space-y-3 bg-card border border-border shadow-sm">
          {method === 'upi' ? (
            <div className="space-y-2">
              <span className="text-muted-foreground text-[10px] font-bold uppercase tracking-wider">UPI ID</span>
              <div className="flex items-center bg-secondary border border-border rounded-xl px-4 py-3">
                <span className="material-symbols-outlined text-muted-foreground mr-3 text-sm">alternate_email</span>
                <input type="text" placeholder="yourname@upi" value={upiId} onChange={e => setUpiId(e.target.value)}
                  className="bg-transparent w-full text-foreground text-sm outline-none placeholder:text-muted-foreground/50" />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="space-y-2">
                <span className="text-muted-foreground text-[10px] font-bold uppercase tracking-wider">Account Number</span>
                <div className="flex items-center bg-secondary border border-border rounded-xl px-4 py-3">
                  <input type="text" placeholder="Enter account number" value={accountNumber} onChange={e => setAccountNumber(e.target.value)}
                    className="bg-transparent w-full text-foreground text-sm outline-none placeholder:text-muted-foreground/50" />
                </div>
              </div>
              <div className="space-y-2">
                <span className="text-muted-foreground text-[10px] font-bold uppercase tracking-wider">IFSC Code</span>
                <div className="flex items-center bg-secondary border border-border rounded-xl px-4 py-3">
                  <input type="text" placeholder="Enter IFSC code" value={ifscCode} onChange={e => setIfscCode(e.target.value)}
                    className="bg-transparent w-full text-foreground text-sm outline-none placeholder:text-muted-foreground/50" />
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {/* Amount */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="rounded-2xl p-4 bg-card border border-border shadow-sm">

          <div className="flex items-center gap-2 mb-3">
            <span className="material-symbols-outlined text-primary text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>payments</span>
            <span className="text-foreground font-bold text-sm">Withdraw amount</span>
          </div>
          <div className="grid grid-cols-3 gap-2 mb-3">
            {amounts.map(amt => (
              <button key={amt} onClick={() => setAmount(String(amt))}
                className={`py-2.5 rounded-xl text-sm font-bold transition-all border shadow-sm ${amount === String(amt) ? 'bg-primary border-primary text-primary-foreground' : 'bg-secondary text-muted-foreground border-border hover:bg-muted'
                  }`}>₹{amt.toLocaleString()}</button>
            ))}
          </div>
          <div className="flex items-center bg-secondary border border-border rounded-xl px-4 py-3 mb-4">
            <span className="text-muted-foreground mr-2 font-bold">₹</span>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
              className="bg-transparent w-full text-foreground font-bold text-lg outline-none placeholder:text-muted-foreground/50"
              placeholder="Enter amount" min={300} max={50000} />
          </div>

          <button onClick={handleWithdraw} disabled={!amount || parseFloat(amount) < 300}
            className="w-full py-4 rounded-2xl font-bold text-lg uppercase tracking-wider transition-all bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/20 disabled:opacity-30 disabled:cursor-not-allowed active:scale-[0.98]">
            Withdraw ₹{amount || '0'}
          </button>
        </motion.div>

        {/* History */}
        {withdrawalHistory.length > 0 && (
          <div className="rounded-2xl p-4 bg-card border border-border shadow-sm">
            <span className="text-foreground font-bold text-sm mb-3 block">Withdrawal History</span>
            <div className="space-y-2">
              {withdrawalHistory.slice(0, 5).map(tx => (
                <div key={tx.id} className="flex items-center justify-between p-3 rounded-xl bg-secondary border border-border">
                  <div>
                    <span className="text-foreground text-xs font-bold">{new Date(tx.date).toLocaleDateString()}</span>
                    <br /><span className="text-muted-foreground text-[10px]">{new Date(tx.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-primary font-bold text-sm">₹{tx.amount}</span>
                    <span className="text-[8px] px-2 py-0.5 bg-brand-green/10 text-brand-green rounded-full font-bold uppercase">{tx.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Live Withdrawals */}
        <div className="rounded-2xl p-4 mb-4 bg-card border border-border shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-brand-green animate-pulse" />
            <span className="text-foreground font-bold text-sm">Live Withdrawals</span>
          </div>
          <div className="space-y-2 max-h-[200px] overflow-y-auto">
            <AnimatePresence>
              {liveWithdrawals.map(w => (
                <motion.div key={w.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-secondary border border-border">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-brand-green/10 flex items-center justify-center">
                      <span className="material-symbols-outlined text-brand-green text-sm">person</span>
                    </div>
                    <div>
                      <span className="text-foreground text-[11px] font-bold">{w.username}</span>
                      <br /><span className="text-muted-foreground text-[9px]">{w.time.toLocaleTimeString()}</span>
                    </div>
                  </div>
                  <span className="text-brand-green font-bold text-xs">₹{w.amount}</span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Modals */}
      {showSuccess && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50">
          <div className="bg-card p-8 rounded-3xl text-center border border-border mx-4 shadow-xl">
            <div className="text-6xl mb-4">✅</div>
            <h2 className="text-2xl font-bold text-primary font-heading mb-2">Success!</h2>
            <p className="text-muted-foreground text-sm">₹{amount} is being processed</p>
          </div>
        </motion.div>
      )}
      {showDepositRequired && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50"
          onClick={() => setShowDepositRequired(false)}>
          <div className="bg-card p-8 rounded-3xl text-center border border-border mx-4 max-w-sm shadow-xl" onClick={e => e.stopPropagation()}>
            <span className="material-symbols-outlined text-destructive text-6xl mb-4">warning</span>
            <h2 className="text-xl font-bold text-destructive font-heading mb-3">Deposit Required!</h2>
            <p className="text-muted-foreground text-sm mb-6">Deposit at least ₹200 before withdrawing.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowDepositRequired(false)} className="flex-1 py-3 rounded-xl bg-secondary text-foreground font-bold text-sm border border-border">Cancel</button>
              <button onClick={() => router.push('/wallet/deposit')} className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-sm shadow-md">Deposit</button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default function WithdrawPage() {
  return (
    <WalletProvider>
      <UserProvider>
        <WithdrawContent />
      </UserProvider>
    </WalletProvider>
  )
}
