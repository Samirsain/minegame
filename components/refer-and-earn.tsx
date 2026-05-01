'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Copy, Check, Users, Gift, Zap, TrendingUp } from 'lucide-react'
import { useUser } from '@/lib/user-context'
import { motion } from 'framer-motion'
import Image from 'next/image'

export function ReferAndEarn() {
  const { user } = useUser()
  const [copied, setCopied] = useState(false)
  const [referralCode, setReferralCode] = useState('')
  const [earnings, setEarnings] = useState(0)
  const [totalReferrals, setTotalReferrals] = useState(0)
  const [monthlyPotential, setMonthlyPotential] = useState(0)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    try {
      let userId = localStorage.getItem('user-id')
      if (!userId) {
        userId = `USER-${Date.now()}-${Math.random().toString(36).substr(2, 8).toUpperCase()}`
        localStorage.setItem('user-id', userId)
      }

      const storedCode = localStorage.getItem(`referral-code-${userId}`)
      if (storedCode) {
        setReferralCode(storedCode)
      } else {
        const newCode = `AREA025${Math.random().toString(36).substring(2, 8).toUpperCase()}`
        localStorage.setItem(`referral-code-${userId}`, newCode)
        setReferralCode(newCode)
      }

      const referralEarnings = localStorage.getItem(`referral-earnings-${userId}`)
      if (referralEarnings) {
        setEarnings(parseFloat(referralEarnings))
      }

      const referralCount = localStorage.getItem(`referral-count-${userId}`)
      if (referralCount) {
        const count = parseInt(referralCount)
        setTotalReferrals(count)
        let potential = count * 20
        if (count >= 100) potential = 50000
        else if (count >= 50) potential = Math.min(count * 20 * 1.5, 50000)
        else if (count >= 20) potential = Math.min(count * 20 * 1.2, 50000)
        setMonthlyPotential(potential)
      }
    } catch (error) {
      console.error('[v0] localStorage error in ReferAndEarn:', error)
    }
  }, [])

  if (!mounted) {
    return <div className="h-20" />
  }

  const copyToClipboard = () => {
    try {
      navigator.clipboard.writeText(referralCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('[v0] Clipboard error:', error)
    }
  }

  const shareViaWhatsApp = () => {
    try {
      const text = `🎮 Join AREA025 Gaming and get ₹20 FREE! Use my referral code: ${referralCode} and we both get ₹20 bonus! 💰🔥`
      if (typeof window !== 'undefined') {
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank')
      }
    } catch (error) {
      console.error('[v0] WhatsApp share error:', error)
    }
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl"
      >
        <div className="relative h-72 md:h-96 bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 rounded-2xl overflow-hidden group">
          <Image
            src="/girl-promoting-refer-and-earn-bonus-gaming.jpg"
            alt="Girl promoting Refer and Earn - Earn ₹50,000 monthly"
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          
          {/* Fire effect overlays */}
          <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-orange-400 to-red-600 rounded-full blur-3xl opacity-40 animate-pulse" />
          <div className="absolute bottom-0 right-0 w-40 h-40 bg-gradient-to-tl from-yellow-400 to-orange-500 rounded-full blur-3xl opacity-30 animate-pulse" />
          
          <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="relative z-10"
            >
              <div className="flex items-baseline gap-2 mb-2">
                <h2 className="text-4xl md:text-5xl font-bold text-white neon-glow">₹50,000</h2>
                <span className="text-lg md:text-xl text-amber-200 font-bold">Monthly Earning Potential</span>
              </div>
              <p className="text-base md:text-lg text-white/90">Refer friends and earn ₹20 per signup + exclusive bonuses!</p>
              
              {/* Achievement milestone display */}
              <div className="flex gap-4 mt-4">
                <div className="glass-card px-4 py-2 rounded-lg backdrop-blur-md border border-white/20">
                  <div className="text-xs text-white/70">Current Rate</div>
                  <div className="text-lg font-bold text-green-400">₹{(totalReferrals * 20).toFixed(0)}</div>
                </div>
                <div className="glass-card px-4 py-2 rounded-lg backdrop-blur-md border border-white/20">
                  <div className="text-xs text-white/70">Your Referrals</div>
                  <div className="text-lg font-bold text-amber-300">{totalReferrals}</div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Referral Stats - Updated with monthly potential */}
      <div className="grid md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Card className="glossy p-6 neon-border">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-accent/20 flex items-center justify-center">
                <Gift className="w-7 h-7 text-accent" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Earned So Far</div>
                <div className="text-3xl font-bold">₹{earnings.toFixed(2)}</div>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 0 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Card className="glossy p-6 neon-border">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center">
                <Users className="w-7 h-7 text-primary" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Total Referrals</div>
                <div className="text-3xl font-bold">{totalReferrals}</div>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 20 }}
        >
          <Card className="glossy p-6 neon-border bg-gradient-to-br from-orange-500/10 to-red-500/10">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-orange-500/20 flex items-center justify-center">
                <TrendingUp className="w-7 h-7 text-orange-400" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Monthly Potential</div>
                <div className="text-3xl font-bold text-orange-400">₹{monthlyPotential.toFixed(0)}</div>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Referral Code Section */}
      <Card className="glossy p-6 md:p-8">
        <h3 className="text-2xl font-bold mb-2 neon-glow">Your Referral Code</h3>
        <p className="text-muted-foreground mb-6">Share this code with friends to earn ₹20 for each signup + monthly bonuses up to ₹50,000!</p>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 flex items-center gap-2 glass p-4 rounded-lg border border-purple-500/30">
            <code className="text-lg font-bold flex-1 text-primary">{referralCode}</code>
            <Button
              size="sm"
              variant="ghost"
              onClick={copyToClipboard}
              className="hover:neon-border"
            >
              {copied ? <Check className="w-4 h-4 text-accent" /> : <Copy className="w-4 h-4" />}
            </Button>
          </div>

          <Button
            onClick={shareViaWhatsApp}
            className="glossy hover:neon-border bg-green-600 hover:bg-green-700 whitespace-nowrap"
          >
            Share on WhatsApp
          </Button>
        </div>
      </Card>

      <Card className="glossy p-6 md:p-8">
        <h3 className="text-2xl font-bold mb-6 neon-glow">Earning Milestones</h3>

        <div className="space-y-3">
          {[
            { referrals: 10, bonus: '₹50', rate: '₹200/month' },
            { referrals: 20, bonus: '₹150', rate: '₹480/month' },
            { referrals: 50, bonus: '₹500', rate: '₹1,500/month' },
            { referrals: 100, bonus: '₹1,000', rate: '₹50,000/month' },
          ].map((milestone, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`glass p-4 rounded-lg border-2 transition-all ${
                totalReferrals >= milestone.referrals
                  ? 'border-green-500/50 bg-green-500/5'
                  : 'border-muted/30'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                    totalReferrals >= milestone.referrals
                      ? 'bg-green-500/20 text-green-400'
                      : 'bg-muted/50 text-muted-foreground'
                  }`}>
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold">{milestone.referrals} Referrals</div>
                    <div className="text-sm text-muted-foreground">Milestone Bonus: {milestone.bonus}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-accent">{milestone.rate}</div>
                  <div className="text-xs text-muted-foreground">
                    {totalReferrals >= milestone.referrals ? '✓ Unlocked' : `${milestone.referrals - totalReferrals} more needed`}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </Card>

      {/* How It Works */}
      <Card className="glossy p-6 md:p-8">
        <h3 className="text-2xl font-bold mb-6 neon-glow">How It Works</h3>

        <div className="space-y-4">
          {[
            {
              number: 1,
              title: 'Share Your Code',
              description: 'Give your referral code to friends and family'
            },
            {
              number: 2,
              title: 'They Register',
              description: 'Your friend signs up using your referral code'
            },
            {
              number: 3,
              title: 'Earn ₹20',
              description: 'You get ₹20 bonus when they register'
            },
            {
              number: 4,
              title: 'They Earn ₹20',
              description: 'Your friend also gets ₹20 free bonus instantly'
            },
          ].map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex gap-4 glass p-4 rounded-lg hover:neon-border transition-all"
            >
              <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                <span className="font-bold text-accent">{step.number}</span>
              </div>
              <div>
                <div className="font-semibold">{step.title}</div>
                <div className="text-sm text-muted-foreground">{step.description}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </Card>
    </div>
  )
}
