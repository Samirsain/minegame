'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import Link from 'next/link'

export default function LoginPage() {
  const router = useRouter()
  const [phone,        setPhone]        = useState('')
  const [password,     setPassword]     = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoggingIn,  setIsLoggingIn]  = useState(false)

  useEffect(() => {
    const check = async () => {
      try {
        const res  = await fetch('/api/auth/session')
        const data = await res.json()
        if (data.authenticated || localStorage.getItem('user-registered') === 'true') router.replace('/')
      } catch {
        if (localStorage.getItem('user-registered') === 'true') router.replace('/')
      }
    }
    check()
  }, [router])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const cleanPhone = phone.replace(/\D/g, '')
    if (cleanPhone.length < 10) { toast.error('Invalid Phone', { description: 'Enter a valid 10-digit number' }); return }
    if (!password)              { toast.error('Password Required', { description: 'Enter your password' }); return }
    setIsLoggingIn(true)
    try {
      const res  = await fetch('/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: cleanPhone, password }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error('Login Failed', { description: data.error || 'Phone or password incorrect' }); setIsLoggingIn(false); return }
      localStorage.setItem('user-registered', 'true')
      window.dispatchEvent(new Event('storage'))
      toast.success('Welcome Back!', { description: 'Login successful' })
      router.replace('/')
    } catch {
      toast.error('Network Error', { description: 'Check your connection and try again.' })
      setIsLoggingIn(false)
    }
  }

  return (
    <div className="min-h-screen relative flex flex-col overflow-x-hidden bg-background">
      {/* Ambient blobs */}
      <div className="fixed top-20 -right-32 w-72 h-72 rounded-full bg-primary/10 blur-[100px] pointer-events-none" />
      <div className="fixed bottom-40 -left-32 w-72 h-72 rounded-full bg-brand-green/10 blur-[100px] pointer-events-none" />

      <main className="flex-1 pt-12 pb-12 px-5 flex flex-col z-10">

        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center mb-8"
        >
          <img src="/assets/logo-main.svg" alt="WinPay" className="h-16 w-auto mx-auto mb-4 object-contain brightness-110" />
          <h1 className="text-3xl font-heading font-black text-foreground tracking-tighter">WinPay</h1>
          <p className="text-sm text-muted-foreground mt-1">WinPay Platform</p>
        </motion.div>

        {/* Headline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-2"
        >
          <h1 className="font-heading text-3xl font-bold text-foreground tracking-tight">
            Welcome Back
          </h1>
          <p className="text-muted-foreground text-sm mt-1.5 font-medium">
            Login to continue playing
          </p>
        </motion.div>

        {/* Login badge */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 }}
          className="mb-8"
        >
          <div className="inline-flex items-center gap-2 bg-brand-orange-soft border border-primary/20 px-4 py-2 rounded-2xl shadow-sm">
            <span className="material-symbols-outlined text-primary text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
              sports_esports
            </span>
            <span className="text-[11px] tracking-wide font-bold text-primary uppercase">
              Your Games Are Waiting!
            </span>
          </div>
        </motion.div>

        {/* Form */}
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          onSubmit={handleLogin}
          className="space-y-4"
        >
          {/* Phone */}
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
                value={phone}
                onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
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
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="bg-transparent border-none text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-0 shadow-none text-base font-medium px-0"
                required
              />
              <span
                className="material-symbols-outlined text-muted-foreground ml-2 cursor-pointer hover:text-foreground transition-colors text-xl"
                onClick={() => setShowPassword(v => !v)}
              >
                {showPassword ? 'visibility' : 'visibility_off'}
              </span>
            </div>
          </div>

          {/* Login Button */}
          <div className="pt-4">
            <motion.button
              type="submit"
              disabled={isLoggingIn}
              whileTap={{ scale: 0.95 }}
              className="w-full py-4 rounded-2xl bg-primary text-white font-bold tracking-widest uppercase flex items-center justify-center gap-3 transition-all relative overflow-hidden group disabled:opacity-60 shadow-[0_4px_16px_rgba(249,115,22,0.3)]"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
              {isLoggingIn ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                />
              ) : (
                <>
                  Login
                  <span className="material-symbols-outlined text-lg">login</span>
                </>
              )}
            </motion.button>
          </div>
        </motion.form>

        {/* Register link */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-center mt-8 text-sm text-muted-foreground font-medium"
        >
          Don&apos;t have an account?{' '}
          <Link href="/register" className="text-primary font-bold hover:underline">
            Register Now
          </Link>
        </motion.p>

        {/* Trust card — same style as register */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-10 bg-card border border-border rounded-2xl p-5 relative overflow-hidden shadow-sm"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-brand-orange-soft flex items-center justify-center border border-primary/20">
              <span className="material-symbols-outlined text-primary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                lock
              </span>
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">100% Secure &amp; Trusted</p>
              <p className="text-[11px] font-medium text-muted-foreground mt-0.5">Your data is encrypted &amp; safe</p>
            </div>
          </div>
        </motion.div>

      </main>
    </div>
  )
}
