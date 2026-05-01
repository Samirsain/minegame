'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { RegistrationBonusBadge } from '@/components/registration-bonus-badge'
import { Suspense } from 'react'
import Link from 'next/link'

function RegisterContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const referralCode = searchParams.get('ref')

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    password: '',
    confirmPassword: '',
  })
  const [agreed, setAgreed] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [isRegistering, setIsRegistering] = useState(false)
  const [showBonusBadge, setShowBonusBadge] = useState(false)

  // If already logged in, redirect to home
  useEffect(() => {
    const isLoggedIn = localStorage.getItem('user-registered') === 'true'
    if (isLoggedIn) {
      router.replace('/')
    }
  }, [router])

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      toast.error('Name Required', { description: 'Please enter your name' })
      return
    }

    if (!formData.phone || formData.phone.replace(/\D/g, '').length < 10) {
      toast.error('Invalid Phone', { description: 'Please enter a valid 10-digit mobile number' })
      return
    }

    if (formData.password.length < 6) {
      toast.error('Weak Password', { description: 'Password must be at least 6 characters' })
      return
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('Password Mismatch', { description: 'Passwords do not match' })
      return
    }

    if (!agreed) {
      toast.error('Terms & Conditions', { description: 'Please agree to the Terms & Conditions' })
      return
    }

    setIsRegistering(true)

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          phone: formData.phone.replace(/\D/g, ''),
          password: formData.password,
          referralCode: referralCode || null,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error('Registration Failed', { description: data.error || 'Something went wrong' })
        setIsRegistering(false)
        return
      }

      // Success
      localStorage.setItem('user-registered', 'true') 
      window.dispatchEvent(new Event('storage'))

      setShowBonusBadge(true)

      setTimeout(() => {
        router.replace('/')
      }, 3000)
    } catch (err) {
      toast.error('Network Error', { description: 'Please check your connection and try again.' })
      setIsRegistering(false)
    }
  }

  const handleBonusBadgeComplete = () => {
    setShowBonusBadge(false)
    router.replace('/')
  }

  return (
    <div className="min-h-screen relative flex flex-col overflow-x-hidden bg-background">
      {/* Background ambient */}
      <div className="fixed top-20 -right-32 w-72 h-72 rounded-full bg-primary/10 blur-[100px] pointer-events-none" />
      <div className="fixed bottom-40 -left-32 w-72 h-72 rounded-full bg-brand-green/10 blur-[100px] pointer-events-none" />

      {/* Registration Bonus Badge */}
      <RegistrationBonusBadge
        isVisible={showBonusBadge}
        onComplete={handleBonusBadgeComplete}
        bonusAmount={225}
      />

      {/* Main Content */}
      <main className="flex-1 pt-12 pb-12 px-5 flex flex-col z-10">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex justify-center mb-8"
        >
          <img src="/assets/logo-main.svg" alt="WinPay" className="h-16 w-auto object-contain brightness-110 drop-shadow-sm" loading="eager" />
        </motion.div>

        {/* Headline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-2"
        >
          <h1 className="font-heading text-3xl font-bold text-foreground tracking-tight">
            🎁 ₹225 FREE Cash — Aapka Welcome Gift!
          </h1>
          <p className="text-muted-foreground text-sm mt-1.5 font-medium">
            30 seconds mein account banao aur paisa seedha aapke wallet mein!
          </p>
        </motion.div>

        {/* Bonus Tag */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 }}
          className="mb-8"
        >
          <div className="inline-flex items-center gap-2 bg-brand-green-soft border border-brand-green/20 px-4 py-2 rounded-2xl shadow-sm">
            <span
              className="material-symbols-outlined text-brand-green text-lg"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              redeem
            </span>
            <span className="text-[11px] tracking-wide font-bold text-brand-green uppercase">
              Register & Get ₹225 Free
            </span>
          </div>
          {referralCode && (
            <div className="mt-2 inline-flex items-center gap-2 bg-brand-orange-soft border border-primary/20 px-3 py-1.5 rounded-xl shadow-sm">
              <span className="material-symbols-outlined text-primary text-sm">person_add</span>
              <span className="text-[10px] font-bold text-primary uppercase tracking-wider">
                Referred by: {referralCode}
              </span>
            </div>
          )}
        </motion.div>

        {/* Urgency Banner */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="mb-6 bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex items-start gap-3"
        >
          <span className="relative flex h-3 w-3 mt-1">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
          </span>
          <div>
            <p className="text-red-500 text-xs font-bold uppercase tracking-wider">LIVE OFFER — Aaj sirf 847 spots baaki hain!</p>
            <p className="text-muted-foreground text-[11px] mt-0.5">Kal yeh offer band ho sakta hai. Abhi register karo!</p>
          </div>
        </motion.div>

        {/* Registration Form */}
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          onSubmit={handleRegister}
          className="space-y-4"
        >
          {/* Name */}
          <div>
            <label className="block text-[10px] font-bold text-muted-foreground mb-2 ml-1 uppercase tracking-[0.2em]">
              Your Name
            </label>
            <div className="flex items-center bg-card border border-border rounded-2xl px-4 py-1.5 focus-within:border-primary/50 focus-within:shadow-[0_0_0_2px_rgba(249,115,22,0.1)] transition-all duration-300 shadow-sm">
              <span className="material-symbols-outlined text-muted-foreground mr-2 text-xl">person</span>
              <Input
                type="text"
                placeholder="Enter your name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="bg-transparent border-none text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-0 shadow-none text-base font-medium px-0"
                required
              />
            </div>
          </div>

          {/* Phone Number */}
          <div>
            <label className="block text-[10px] font-bold text-muted-foreground mb-2 ml-1 uppercase tracking-[0.2em]">
              Phone Number
            </label>
            <div className="flex items-center bg-card border border-border rounded-2xl px-4 py-1.5 focus-within:border-primary/50 focus-within:shadow-[0_0_0_2px_rgba(249,115,22,0.1)] transition-all duration-300 shadow-sm">
              <span className="material-symbols-outlined text-muted-foreground mr-2 text-xl">phone_android</span>
              <span className="text-muted-foreground text-sm font-bold mr-2">+91</span>
              <Input
                type="tel"
                placeholder="00000 00000"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/[^\d]/g, '').slice(0, 10) })}
                className="bg-transparent border-none text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-0 shadow-none text-base font-medium px-0"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-[10px] font-bold text-muted-foreground mb-2 ml-1 uppercase tracking-[0.2em]">
              Password
            </label>
            <div className="flex items-center bg-card border border-border rounded-2xl px-4 py-1.5 focus-within:border-primary/50 focus-within:shadow-[0_0_0_2px_rgba(249,115,22,0.1)] transition-all duration-300 shadow-sm">
              <span className="material-symbols-outlined text-muted-foreground mr-2 text-xl">lock</span>
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="Min. 6 characters"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="bg-transparent border-none text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-0 shadow-none text-base font-medium px-0"
                required
                minLength={6}
              />
              <span
                className="material-symbols-outlined text-muted-foreground ml-2 cursor-pointer hover:text-foreground transition-colors text-xl"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'visibility' : 'visibility_off'}
              </span>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-[10px] font-bold text-muted-foreground mb-2 ml-1 uppercase tracking-[0.2em]">
              Confirm Password
            </label>
            <div className="flex items-center bg-card border border-border rounded-2xl px-4 py-1.5 focus-within:border-primary/50 focus-within:shadow-[0_0_0_2px_rgba(249,115,22,0.1)] transition-all duration-300 shadow-sm">
              <span className="material-symbols-outlined text-muted-foreground mr-2 text-xl">verified_user</span>
              <Input
                type="password"
                placeholder="Re-enter password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                className="bg-transparent border-none text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-0 shadow-none text-base font-medium px-0"
                required
              />
            </div>
          </div>

          {/* Terms & Conditions */}
          <div className="flex items-start gap-3 px-1 pt-2">
            <Checkbox
              id="terms"
              checked={agreed}
              onCheckedChange={(checked) => setAgreed(checked as boolean)}
              className="mt-0.5 border-muted-foreground/30 data-[state=checked]:bg-primary data-[state=checked]:text-white"
            />
            <label htmlFor="terms" className="text-xs text-muted-foreground leading-relaxed cursor-pointer font-medium">
              I am 18+ and agree to the{' '}
              <span className="text-primary hover:underline font-bold">Terms of Service</span> and{' '}
              <span className="text-primary hover:underline font-bold">Privacy Policy</span>.
            </label>
          </div>

          {/* CTA Button */}
          <div className="pt-4">
            <motion.button
              type="submit"
              disabled={isRegistering}
              whileTap={{ scale: 0.95 }}
              className="w-full py-4 rounded-2xl bg-primary text-white font-bold tracking-widest uppercase flex items-center justify-center gap-3 transition-all relative overflow-hidden group disabled:opacity-60 shadow-[0_4px_16px_rgba(249,115,22,0.3)]"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
              {isRegistering ? (
               <motion.div
                 animate={{ rotate: 360 }}
                 transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                 className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
               />
              ) : (
                <>
                  Create Account
                  <span className="material-symbols-outlined text-lg">arrow_forward</span>
                </>
              )}
            </motion.button>
          </div>
        </motion.form>

        {/* Login Link */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-center mt-8 text-sm text-muted-foreground font-medium"
        >
          Already have an account?{' '}
          <Link href="/login" className="text-primary font-bold hover:underline">
            Login Now
          </Link>
        </motion.p>

        {/* Social Proof */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-10 bg-card border border-border rounded-2xl p-5 relative overflow-hidden shadow-sm"
        >
          <div className="flex items-center gap-3 mb-4">
            <span className="material-symbols-outlined text-brand-orange text-xl">emoji_events</span>
            <p className="text-sm font-bold text-foreground tracking-wide">🏆 Aaj ke Winners:</p>
          </div>
          <div className="space-y-3">
            {[
              { n: 'Rahul M.', l: 'Delhi', a: '₹2,450' },
              { n: 'Priya S.', l: 'Mumbai', a: '₹850' },
              { n: 'Amit K.', l: 'Jaipur', a: '₹5,200' },
              { n: 'Sunita R.', l: 'Pune', a: '₹1,100' },
            ].map((w, i) => (
              <div key={i} className="flex items-center justify-between text-xs font-medium border-b border-border/40 pb-2 last:border-0 last:pb-0">
                <span className="text-muted-foreground">{w.n} ({w.l})</span>
                <span className="text-brand-green font-bold flex items-center gap-1">
                  → {w.a} jeeta <span className="material-symbols-outlined text-[10px]">check_circle</span>
                </span>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-muted-foreground/80 mt-4 text-center font-medium italic">
            ...aur 12,847 aur logon ne aaj paisa nikala!
          </p>
        </motion.div>
      </main>
    </div>
  )
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center text-foreground font-heading">Loading...</div>}>
      <RegisterContent />
    </Suspense>
  )
}
