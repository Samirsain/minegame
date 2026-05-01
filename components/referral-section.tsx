'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Copy, CheckCircle2, Gift, Users, Share2, Wallet, ChevronDown, ChevronUp } from 'lucide-react'
import { toast } from 'sonner'
import { Confetti } from '@/components/ui/confetti'

interface Referral {
  mobile: string
  joinedAt: string
  hasDeposited: boolean
  bonusEarned: number
}

interface ReferData {
  referralCode: string
  referralLink: string
  totalReferred: number
  totalConverted: number
  totalBonusEarned: number
  referrals: Referral[]
}

export function ReferralSection() {
  const [data, setData] = useState<ReferData | null>(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const [showList, setShowList] = useState(false)

  useEffect(() => {
    fetch('/api/user/referrals')
      .then(r => r.json())
      .then(d => {
        if (!d.error) setData(d)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const referralLink = data?.referralLink || ''
  const referralCode = data?.referralCode || ''

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(referralLink)
      setCopied(true)
      toast.success('Referral link copied!', { description: 'Share it with friends to start earning.' })
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Copy failed', { description: 'Please copy manually.' })
    }
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join WinPay & Earn',
          text: `Join WinPay and win real Paytm cash daily! Register now & get ₹225 bonus instantly.\n\nPlay slots, teen patti, dice & more.\n\nDownload WinPay app here: ${referralLink}`,
          url: referralLink,
        })
      } catch { /* user cancelled */ }
    } else {
      copyToClipboard()
    }
  }

  const steps = [
    { num: '1', title: 'Share Your Link', desc: 'Send your unique referral link to friends.' },
    { num: '2', title: 'Friend Signs Up', desc: 'They register using your link.' },
    { num: '3', title: 'Both Get ₹22', desc: 'You & your friend both get ₹22 bonus on their first deposit!' },
  ]

  return (
    <div className="space-y-6 relative">
      <Confetti trigger={copied} />

      {/* Header */}
      <div className="text-center space-y-1">
        <h1 className="text-2xl font-heading font-bold text-foreground tracking-tight">
          Refer & <span className="text-primary">Earn</span>
        </h1>
        <p className="text-muted-foreground text-sm">₹22 for you + ₹22 for your friend</p>
      </div>

      {/* Promo Card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-2xl border border-border overflow-hidden"
      >
        <div className="p-5 border-b border-border">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 rounded-2xl bg-brand-orange-soft flex items-center justify-center">
              <Gift className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-base font-heading font-semibold text-foreground">
                Earn <span className="text-primary">₹22</span> Per Friend
              </h2>
              <p className="text-xs text-muted-foreground">Credited on their first deposit</p>
            </div>
          </div>

          {/* Code row */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Your Referral Link</span>
            {loading
              ? <div className="h-5 w-20 bg-muted rounded-full animate-pulse" />
              : <span className="text-[10px] font-bold text-primary bg-brand-orange-soft px-2.5 py-1 rounded-full uppercase tracking-wider border border-primary/20">
                  Code: {referralCode}
                </span>
            }
          </div>

          {/* Link + copy */}
          <div className="flex gap-2">
            <div className="flex-1 bg-background rounded-xl px-3 py-3 flex items-center overflow-hidden border border-border">
              {loading
                ? <div className="h-4 w-full bg-muted rounded animate-pulse" />
                : <span className="text-xs text-foreground/80 truncate select-all font-medium">{referralLink}</span>
              }
            </div>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={copyToClipboard}
              disabled={loading}
              className="w-11 rounded-xl bg-primary flex items-center justify-center text-primary-foreground disabled:opacity-50"
            >
              {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </motion.button>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2">
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={copyToClipboard}
            className="flex items-center justify-center gap-2 py-3.5 hover:bg-background/50 transition-colors border-r border-border"
          >
            <Copy className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-semibold text-foreground/80">Copy Link</span>
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleShare}
            className="flex items-center justify-center gap-2 py-3.5 text-primary hover:bg-brand-orange-soft transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span className="text-sm font-semibold">Share Now</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        {[
          {
            icon: <Users className="w-5 h-5 text-primary" />,
            label: 'Total Referred',
            value: loading ? null : (data?.totalReferred ?? 0),
            sub: !loading && (data?.totalConverted ?? 0) > 0 ? `${data?.totalConverted} deposited` : null,
          },
          {
            icon: <Wallet className="w-5 h-5 text-brand-green" />,
            label: 'Bonus Earned',
            value: loading ? null : `₹${data?.totalBonusEarned ?? 0}`,
            sub: null,
            green: true,
          },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.05 }}
            className="bg-card border border-border rounded-2xl p-4"
          >
            <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center mb-3">
              {stat.icon}
            </div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">{stat.label}</p>
            {loading
              ? <div className="h-8 w-12 bg-muted rounded animate-pulse" />
              : <p className={`text-3xl font-heading font-bold tracking-tight ${stat.green ? 'text-brand-green' : 'text-foreground'}`}>
                  {stat.value}
                </p>
            }
            {stat.sub && (
              <p className="text-[10px] text-brand-green font-semibold mt-1">{stat.sub} ✓</p>
            )}
          </motion.div>
        ))}
      </div>

      {/* Referral List */}
      {!loading && (data?.totalReferred ?? 0) > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-card border border-border rounded-2xl overflow-hidden"
        >
          <button
            onClick={() => setShowList(v => !v)}
            className="w-full flex items-center justify-between px-4 py-4"
          >
            <span className="text-sm font-semibold text-foreground">My Referrals ({data?.totalReferred})</span>
            {showList ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
          </button>

          <AnimatePresence>
            {showList && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <div className="px-4 pb-4 space-y-1">
                  {data?.referrals.map((r, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between py-3 border-t border-border"
                    >
                      <div>
                        <p className="text-sm font-semibold text-foreground">{r.mobile}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          {new Date(r.joinedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </p>
                      </div>
                      <span
                        className="text-[10px] font-bold px-3 py-1 rounded-full"
                        style={{
                          background: r.hasDeposited ? 'rgba(16,185,129,0.12)' : 'rgba(245,166,35,0.12)',
                          color: r.hasDeposited ? '#10B981' : '#F5A623',
                        }}
                      >
                        {r.hasDeposited ? `+₹${r.bonusEarned} earned` : 'Pending deposit'}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {/* How It Works */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-card border border-border rounded-2xl p-5"
      >
        <h3 className="text-sm font-heading font-semibold text-foreground mb-4">How It Works</h3>
        <div className="space-y-4">
          {steps.map((step, i) => (
            <div key={step.num} className="flex gap-3.5 items-start">
              <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
                <span className="text-primary-foreground font-bold text-xs">{step.num}</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground mb-0.5">{step.title}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      <p className="text-center text-[10px] font-semibold text-muted-foreground pb-2 tracking-wider">
        Bonus balance is for betting only — not withdrawable
      </p>
    </div>
  )
}
