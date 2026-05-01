'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'

export default function AdminLogin() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async () => {
    if (!username || !password) {
      setError('Please fill in all fields')
      return
    }
    setLoading(true)
    setError('')

    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    })

    if (res.ok) {
      router.push('/admin')
    } else {
      setError('Invalid credentials')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center bg-background overflow-hidden p-4">
      {/* Ambient background blobs */}
      <div className="fixed top-20 -right-32 w-80 h-80 rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
      <div className="fixed bottom-40 -left-32 w-80 h-80 rounded-full bg-primary/5 blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm z-10"
      >
        {/* Logo / Title */}
        <div className="text-center mb-10">
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="mb-4"
          >
            <img src="/assets/logo-main.svg" alt="WinPay" className="h-16 w-auto mx-auto object-contain brightness-110 drop-shadow-2xl" />
          </motion.div>
          <h1 className="text-3xl font-heading font-black text-foreground tracking-tighter">ADMIN ACCESS</h1>
          <p className="text-xs text-muted-foreground mt-2 uppercase tracking-widest font-bold opacity-60">Secure Management Portal</p>
        </div>

        {/* Form Card */}
        <div className="bg-card/50 backdrop-blur-xl border border-border/50 rounded-3xl p-8 space-y-6 shadow-2xl shadow-black/20">
          {error && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-destructive/10 border border-destructive/20 rounded-2xl px-4 py-3 text-xs font-bold text-destructive flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-sm">error</span>
              {error}
            </motion.div>
          )}

          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">
              Administrator ID
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-muted-foreground text-xl">person</span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                className="w-full bg-background border border-border rounded-2xl pl-12 pr-4 py-3.5 text-foreground text-sm focus:outline-none focus:border-primary/50 transition-all placeholder:text-muted-foreground/30 shadow-inner"
                placeholder="Enter ID"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">
              Security Key
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-muted-foreground text-xl">lock</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                className="w-full bg-background border border-border rounded-2xl pl-12 pr-4 py-3.5 text-foreground text-sm focus:outline-none focus:border-primary/50 transition-all placeholder:text-muted-foreground/30 shadow-inner"
                placeholder="••••••••"
              />
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={handleLogin}
            disabled={loading}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-primary to-primary/80 text-white font-bold text-sm uppercase tracking-widest disabled:opacity-60 hover:shadow-lg hover:shadow-primary/20 transition-all flex items-center justify-center gap-2 mt-4"
          >
            {loading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
              />
            ) : (
              <>
                Authorize
                <span className="material-symbols-outlined text-base">verified_user</span>
              </>
            )}
          </motion.button>
        </div>

        <p className="text-center mt-8 text-[10px] text-muted-foreground font-bold uppercase tracking-[0.2em] opacity-40">
          WinPay Platform &copy; 2026
        </p>
      </motion.div>
    </div>
  )
}
