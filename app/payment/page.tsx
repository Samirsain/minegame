'use client'

import { useState, useRef, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'

const UPI_ID = 'devxmir@okhdfcbank'

const PRESET_AMOUNTS = [200, 500, 1000, 2000, 5000, 10000]

const TRUST_BADGES = [
  { icon: 'bolt', label: 'Instant Credit', desc: '< 30 seconds' },
  { icon: 'verified_user', label: '100% Secure', desc: 'SSL encrypted' },
  { icon: 'support_agent', label: '24/7 Support', desc: 'Always online' },
]

export default function PaymentPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-6 h-6 border-2 border-border border-t-primary rounded-full animate-spin" />
      </div>
    }>
      <PaymentContent />
    </Suspense>
  )
}

function PaymentContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialAmount = Number(searchParams.get('amount')) || 500
  const [amount, setAmount] = useState<number>(initialAmount)
  const [copied, setCopied] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleCopyUPI = async () => {
    try {
      await navigator.clipboard.writeText(UPI_ID)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback
      const el = document.createElement('textarea')
      el.value = UPI_ID
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleDone = () => {
    setShowSuccess(true)
    setTimeout(() => {
      setShowSuccess(false)
    }, 3000)
  }

  return (
    <div className="min-h-screen flex flex-col bg-background relative">
      {/* Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between px-page h-14 border-b border-border bg-background/95 backdrop-blur-xl">
        <button
          onClick={() => router.back()}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <span className="material-symbols-outlined text-xl">arrow_back</span>
        </button>
        <span className="text-foreground font-heading font-semibold text-base">
          Payment
        </span>
        <div className="w-6" />
      </header>

      <main className="flex-1 pb-10 px-page space-y-5 pt-4 overflow-y-auto">
        {/* Amount Section */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="section-label mb-3">Select Amount</p>
          <div className="grid grid-cols-3 gap-2.5 mb-3">
            {PRESET_AMOUNTS.map((amt) => (
              <motion.button
                key={amt}
                whileTap={{ scale: 0.95 }}
                onClick={() => setAmount(amt)}
                className={`py-3.5 rounded-xl text-sm font-semibold transition-all border ${
                  amount === amt
                    ? 'bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/15'
                    : 'bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground'
                }`}
              >
                ₹{amt.toLocaleString()}
              </motion.button>
            ))}
          </div>

          {/* Custom input */}
          <div className="flex items-center bg-card border border-border rounded-xl px-4 py-3">
            <span className="text-primary mr-2 font-bold text-lg">₹</span>
            <input
              ref={inputRef}
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="bg-transparent w-full text-foreground font-semibold text-lg outline-none placeholder:text-muted-foreground/50 selectable"
              placeholder="Enter custom amount"
              min={100}
              max={100000}
            />
          </div>
        </motion.section>

        {/* QR Code Card */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="card-elevated p-5 space-y-4"
        >
          <div className="flex items-center gap-2 mb-1">
            <span className="material-symbols-outlined text-primary text-lg">qr_code_scanner</span>
            <h3 className="font-heading font-semibold text-sm text-foreground">
              Scan QR to Pay
            </h3>
          </div>

          {/* QR Image */}
          <div className="flex justify-center">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.25, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="relative bg-white p-3 rounded-2xl border border-border shadow-sm"
            >
              <Image
                src="/qr.png"
                alt="UPI QR Code"
                width={220}
                height={220}
                className="rounded-xl"
                priority
              />
              {/* Amount overlay badge */}
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2">
                <div className="bg-primary text-primary-foreground px-4 py-1.5 rounded-full text-xs font-bold shadow-lg shadow-primary/20">
                  ₹{amount.toLocaleString()}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 pt-2">
            <div className="flex-1 h-px bg-border" />
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
              or pay via UPI ID
            </span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* UPI ID Row */}
          <div className="flex items-center gap-2.5 bg-muted/50 border border-border rounded-xl px-4 py-3">
            <div className="flex-1 min-w-0">
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider mb-0.5">
                UPI ID
              </p>
              <p className="text-foreground font-semibold text-sm truncate selectable">
                {UPI_ID}
              </p>
            </div>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handleCopyUPI}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all duration-200 ${
                copied
                  ? 'bg-brand-green-soft text-brand-green border border-brand-green/20'
                  : 'bg-primary text-primary-foreground shadow-sm'
              }`}
            >
              <span className="material-symbols-outlined text-sm">
                {copied ? 'check_circle' : 'content_copy'}
              </span>
              {copied ? 'Copied!' : 'Copy'}
            </motion.button>
          </div>
        </motion.section>

        {/* Instructions */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
          className="card-flat p-4 space-y-3"
        >
          <h4 className="font-heading text-xs font-semibold text-foreground flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-base">info</span>
            How to Pay
          </h4>
          <div className="space-y-2.5">
            {[
              { step: '1', text: 'Open any UPI app (GPay, PhonePe, Paytm)' },
              { step: '2', text: 'Scan the QR code or copy UPI ID above' },
              { step: '3', text: `Pay ₹${amount.toLocaleString()} to the given UPI ID` },
              { step: '4', text: 'Click "I Have Paid" button below' },
            ].map((item) => (
              <div key={item.step} className="flex items-start gap-2.5">
                <div className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                  {item.step}
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Trust Badges */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="grid grid-cols-3 gap-2"
        >
          {TRUST_BADGES.map((badge) => (
            <div
              key={badge.icon}
              className="flex flex-col items-center gap-1.5 py-3 px-2 bg-card border border-border rounded-xl text-center"
            >
              <span className="material-symbols-outlined text-primary text-lg">
                {badge.icon}
              </span>
              <p className="text-[10px] font-bold text-foreground leading-tight">
                {badge.label}
              </p>
              <p className="text-[9px] text-muted-foreground">{badge.desc}</p>
            </div>
          ))}
        </motion.div>

        {/* CTA Button */}
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={handleDone}
          className="w-full py-4 rounded-2xl bg-primary text-primary-foreground font-bold tracking-widest uppercase flex items-center justify-center gap-3 shadow-[0_4px_20px_rgba(249,115,22,0.3)] relative overflow-hidden group"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
          <span className="material-symbols-outlined text-xl">check_circle</span>
          I Have Paid ₹{amount.toLocaleString()}
        </motion.button>

        {/* Note */}
        <p className="text-center text-[10px] text-muted-foreground pb-4">
          Payment is manually verified. Please allow up to 5 minutes for credit.
          <br />
          For issues, contact support.
        </p>
      </main>

      {/* Success Toast */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-brand-green text-white px-6 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 font-semibold text-sm"
          >
            <span className="material-symbols-outlined text-lg">check_circle</span>
            Payment submitted! Verifying...
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
