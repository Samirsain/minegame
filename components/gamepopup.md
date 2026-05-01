'use client'

import { motion, AnimatePresence, useAnimation } from 'framer-motion'
import { useEffect, useRef } from 'react'

export interface GameResultPopupProps {
  isOpen: boolean
  result: 'win' | 'loss' | 'placed' | null
  betAmount: number
  winAmount?: number
  message?: string
  onClose: () => void
  winningNumber?: number
  winningColor?: string
  selectedNumbers?: number[]
  selectedColor?: string
}

/* ── Theme config ─────────────────────────────────────────────── */
const THEMES = {
  win: {
    emoji: '🏆',
    title: 'WINNER!',
    defaultMsg: 'Spectacular prediction!',
    glow: 'rgba(16,185,129,0.55)',
    glowStrong: 'rgba(52,211,153,0.85)',
    orb1: '#10b981',
    orb2: '#34d399',
    border: 'rgba(52,211,153,0.5)',
    bg: 'linear-gradient(145deg,#041810 0%,#021208 55%,#072416 100%)',
    iconBg: 'radial-gradient(circle at 35% 35%,#34d399,#065f46)',
    iconShadow: '0 0 32px rgba(52,211,153,0.7),0 0 80px rgba(16,185,129,0.35)',
    accentText: '#34d399',
    orbitColor: 'rgba(52,211,153,0.4)',
    btnBg: 'linear-gradient(135deg,#059669,#10b981)',
    btnColor: '#fff',
    btnShadow: '0 6px 24px rgba(16,185,129,0.55)',
    payoutBg: 'linear-gradient(135deg,rgba(6,78,59,0.85),rgba(16,185,129,0.18))',
    payoutBorder: 'rgba(52,211,153,0.45)',
    payoutLabel: 'rgba(52,211,153,0.8)',
    btnText: 'CLAIM REWARD',
    particle: '#34d399',
    confetti: true,
  },
  loss: {
    emoji: '💀',
    title: 'NICE TRY!',
    defaultMsg: 'Better luck next time!',
    glow: 'rgba(239,68,68,0.5)',
    glowStrong: 'rgba(248,113,113,0.85)',
    orb1: '#ef4444',
    orb2: '#f87171',
    border: 'rgba(248,113,113,0.5)',
    bg: 'linear-gradient(145deg,#1a0505 0%,#0f0202 55%,#230a0a 100%)',
    iconBg: 'radial-gradient(circle at 35% 35%,#f87171,#7f1d1d)',
    iconShadow: '0 0 32px rgba(248,113,113,0.7),0 0 80px rgba(239,68,68,0.35)',
    accentText: '#f87171',
    orbitColor: 'rgba(248,113,113,0.4)',
    btnBg: 'rgba(255,255,255,0.07)',
    btnColor: 'rgba(255,255,255,0.75)',
    btnShadow: 'none',
    btnText: 'TRY AGAIN',
    particle: '#f87171',
    confetti: false,
  },
  placed: {
    emoji: '🎲',
    title: 'BET LOCKED!',
    defaultMsg: "You're in! Time to watch.",
    glow: 'rgba(245,158,11,0.5)',
    glowStrong: 'rgba(252,211,77,0.85)',
    orb1: '#f59e0b',
    orb2: '#fcd34d',
    border: 'rgba(252,211,77,0.45)',
    bg: 'linear-gradient(145deg,#16100000 0%,#0d0900 55%,#1e1600 100%)',
    iconBg: 'radial-gradient(circle at 35% 35%,#fcd34d,#78350f)',
    iconShadow: '0 0 32px rgba(252,211,77,0.7),0 0 80px rgba(245,158,11,0.35)',
    accentText: '#fcd34d',
    orbitColor: 'rgba(252,211,77,0.4)',
    btnBg: 'linear-gradient(135deg,#d97706,#f59e0b)',
    btnColor: '#1a0d00',
    btnShadow: '0 6px 24px rgba(245,158,11,0.5)',
    btnText: 'GOOD LUCK! 🤞',
    particle: '#fcd34d',
    confetti: false,
  },
}

/* ── Confetti canvas ──────────────────────────────────────────── */
function ConfettiCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const pieces: { x: number; y: number; r: number; d: number; color: string; tilt: number; tiltAngle: number; tiltAngleIncrement: number }[] = []
    const colors = ['#34d399','#fcd34d','#f472b6','#60a5fa','#a78bfa','#fff','#fb923c']

    for (let i = 0; i < 120; i++) {
      pieces.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        r: Math.random() * 8 + 4,
        d: Math.random() * 120 + 40,
        color: colors[Math.floor(Math.random() * colors.length)],
        tilt: Math.floor(Math.random() * 10) - 10,
        tiltAngle: 0,
        tiltAngleIncrement: (Math.random() * 0.07) + 0.05,
      })
    }

    let frame: number
    let angle = 0

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      angle += 0.01

      pieces.forEach((p, i) => {
        p.tiltAngle += p.tiltAngleIncrement
        p.y += (Math.cos(angle + p.d) + 3 + p.r / 2) * 0.8
        p.tilt = Math.sin(p.tiltAngle) * 12
        p.x += Math.sin(angle) * 0.5

        ctx.beginPath()
        ctx.lineWidth = p.r / 2
        ctx.strokeStyle = p.color
        ctx.moveTo(p.x + p.tilt + p.r / 4, p.y)
        ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 4)
        ctx.stroke()

        // Reset when out of view
        if (p.y > canvas.height) {
          pieces[i] = { ...p, x: Math.random() * canvas.width, y: -10 }
        }
      })

      frame = requestAnimationFrame(draw)
    }

    draw()
    const stop = setTimeout(() => cancelAnimationFrame(frame), 4500)

    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(stop)
    }
  }, [])

  return (
    <canvas
      ref={ref}
      style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 998 }}
    />
  )
}

/* ── Floating particles inside the card ──────────────────────── */
function FloatingParticles({ color }: { color: string }) {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 28, pointerEvents: 'none' }}>
      {Array.from({ length: 10 }).map((_, i) => (
        <motion.div
          key={i}
          style={{
            position: 'absolute',
            width: Math.random() * 4 + 2,
            height: Math.random() * 4 + 2,
            borderRadius: '50%',
            background: color,
            left: `${Math.random() * 90 + 5}%`,
            top: `${Math.random() * 90 + 5}%`,
            boxShadow: `0 0 6px ${color}`,
          }}
          animate={{ opacity: [0, 0.9, 0], scale: [0, 1.5, 0] }}
          transition={{
            duration: 2 + Math.random() * 2,
            repeat: Infinity,
            delay: Math.random() * 2,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  )
}

/* ── Main popup ───────────────────────────────────────────────── */
export function GameResultPopup({
  isOpen,
  result,
  betAmount,
  winAmount = 0,
  message,
  onClose,
  winningNumber,
  winningColor,
  selectedNumbers = [],
  selectedColor,
}: GameResultPopupProps) {
  if (!result) return null
  const t = THEMES[result]

  const hasResultInfo = winningNumber !== undefined || winningColor || selectedNumbers.length > 0 || selectedColor

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Confetti layer */}
          {t.confetti && <ConfettiCanvas />}

          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            style={{
              position: 'fixed', inset: 0, zIndex: 999,
              background: 'rgba(0,0,0,0.75)',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            {/* Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.6, y: 60, rotateX: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
              exit={{ opacity: 0, scale: 0.7, y: 40 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              onClick={e => e.stopPropagation()}
              style={{ width: '90%', maxWidth: 360, perspective: 1000 }}
            >
              <div style={{
                borderRadius: 28,
                padding: '32px 26px 26px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                position: 'relative',
                overflow: 'hidden',
                background: t.bg,
                border: `2px solid ${t.border}`,
                boxShadow: `0 0 0 1px ${t.border}40, 0 24px 100px ${t.glow}, inset 0 1px 0 ${t.border}50`,
              }}>

                {/* Mesh orbs */}
                <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', borderRadius: 28, overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', top: -60, left: -60, width: 200, height: 200, borderRadius: '50%', background: `radial-gradient(circle,${t.orb1},transparent)`, filter: 'blur(40px)', opacity: 0.35 }} />
                  <div style={{ position: 'absolute', bottom: -50, right: -40, width: 160, height: 160, borderRadius: '50%', background: `radial-gradient(circle,${t.orb2},transparent)`, filter: 'blur(40px)', opacity: 0.3 }} />
                </div>

                {/* Shimmer sweep */}
                <motion.div
                  style={{ position: 'absolute', top: 0, width: '55%', height: '100%', background: 'linear-gradient(90deg,transparent,rgba(255,255,255,0.04),transparent)', transform: 'skewX(-15deg)', pointerEvents: 'none' }}
                  animate={{ left: ['-60%', '200%'] }}
                  transition={{ duration: 3, repeat: Infinity, repeatDelay: 1, ease: 'easeInOut' }}
                />

                {/* Floating particles */}
                <FloatingParticles color={t.particle} />

                {/* Close button */}
                <button
                  onClick={onClose}
                  style={{
                    position: 'absolute', top: 14, right: 14, width: 30, height: 30,
                    borderRadius: '50%', border: '1px solid rgba(255,255,255,0.12)',
                    background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.45)',
                    cursor: 'pointer', fontSize: 13, display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 10, lineHeight: 1,
                    transition: 'all .2s',
                  }}
                  onMouseEnter={e => { (e.target as HTMLButtonElement).style.background = 'rgba(255,255,255,0.12)'; (e.target as HTMLButtonElement).style.color = '#fff' }}
                  onMouseLeave={e => { (e.target as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)'; (e.target as HTMLButtonElement).style.color = 'rgba(255,255,255,0.45)' }}
                >✕</button>

                {/* Icon */}
                <motion.div
                  style={{ position: 'relative', marginBottom: 14, zIndex: 2 }}
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.15 }}
                >
                  {/* Orbit ring */}
                  <motion.div
                    animate={{ rotate: result === 'loss' ? -360 : 360 }}
                    transition={{ duration: result === 'placed' ? 3 : 4, repeat: Infinity, ease: 'linear' }}
                    style={{
                      position: 'absolute', inset: -14, borderRadius: '50%',
                      border: `2px dashed ${t.orbitColor}`,
                    }}
                  />

                  {/* Emoji bubble */}
                  <div style={{
                    width: 84, height: 84, borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 40, background: t.iconBg,
                    boxShadow: `${t.iconShadow}, inset 0 1px 0 rgba(255,255,255,0.18)`,
                    position: 'relative', zIndex: 1,
                  }}>
                    {t.emoji}
                  </div>
                </motion.div>

                {/* Title */}
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3, type: 'spring', stiffness: 280, damping: 18 }}
                  style={{
                    fontFamily: "'Bebas Neue', 'Black Han Sans', 'Impact', sans-serif",
                    fontSize: 52,
                    letterSpacing: 4,
                    lineHeight: 1,
                    color: t.accentText,
                    textShadow: `0 0 20px ${t.glowStrong}, 0 0 50px ${t.glow}`,
                    zIndex: 2, position: 'relative',
                  }}
                >
                  {t.title}
                </motion.div>

                {/* Subtitle */}
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  style={{
                    color: 'rgba(255,255,255,0.45)',
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: '2px',
                    textTransform: 'uppercase',
                    marginTop: 4,
                    marginBottom: 22,
                    zIndex: 2,
                    position: 'relative',
                    textAlign: 'center',
                  }}
                >
                  {message || t.defaultMsg}
                </motion.p>

                {/* Amount rows */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.45 }}
                  style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10, zIndex: 2, position: 'relative' }}
                >
                  {/* Loss row */}
                  {result === 'loss' && (
                    <div style={{ background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase' }}>Amount Lost</span>
                      <span style={{ color: '#f87171', fontSize: 28, fontFamily: "'Bebas Neue','Impact',sans-serif", letterSpacing: 1 }}>-₹{betAmount}</span>
                    </div>
                  )}

                  {/* Placed row */}
                  {result === 'placed' && (
                    <div style={{ background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
                      <motion.div
                        style={{ position: 'absolute', top: 0, width: '45%', height: '100%', background: 'linear-gradient(90deg,transparent,rgba(255,255,255,0.05),transparent)', transform: 'skewX(-15deg)' }}
                        animate={{ left: ['-50%', '160%'] }}
                        transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
                      />
                      <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase' }}>Bet Amount</span>
                      <span style={{ color: '#fcd34d', fontSize: 28, fontFamily: "'Bebas Neue','Impact',sans-serif", letterSpacing: 1 }}>₹{betAmount}</span>
                    </div>
                  )}

                  {/* Win rows */}
                  {result === 'win' && (
                    <>
                      <div style={{ background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, padding: '12px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase' }}>Bet Amount</span>
                        <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 22, fontFamily: "'Bebas Neue','Impact',sans-serif", letterSpacing: 1 }}>₹{betAmount}</span>
                      </div>

                      <motion.div
                        initial={{ scale: 0.88, opacity: 0, x: -16 }}
                        animate={{ scale: 1, opacity: 1, x: 0 }}
                        transition={{ type: 'spring', stiffness: 280, damping: 18, delay: 0.55 }}
                        style={{
                          borderRadius: 16,
                          padding: '16px 20px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          position: 'relative',
                          overflow: 'hidden',
                          background: t.payoutBg,
                          border: `1px solid ${t.payoutBorder}`,
                          boxShadow: `0 4px 28px ${t.glow}, inset 0 1px 0 ${t.payoutBorder}`,
                        }}
                      >
                        <motion.div
                          style={{ position: 'absolute', top: 0, width: '40%', height: '100%', background: 'linear-gradient(90deg,transparent,rgba(255,255,255,0.1),transparent)', transform: 'skewX(-15deg)' }}
                          animate={{ left: ['-50%', '180%'] }}
                          transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 0.8, ease: 'easeInOut' }}
                        />
                        <span style={{ color: t.payoutLabel, fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', zIndex: 1, position: 'relative' }}>
                          ⚡ Total Payout
                        </span>
                        <span style={{
                          color: '#34d399',
                          fontSize: 40,
                          fontFamily: "'Bebas Neue','Impact',sans-serif",
                          letterSpacing: 1,
                          textShadow: `0 0 16px rgba(52,211,153,0.9)`,
                          zIndex: 1,
                          position: 'relative',
                        }}>
                          +₹{winAmount}
                        </span>
                      </motion.div>
                    </>
                  )}

                  {/* Info chips */}
                  {hasResultInfo && result !== 'placed' && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6 }}
                      style={{ display: 'flex', gap: 8 }}
                    >
                      {(winningNumber !== undefined || winningColor) && (
                        <div style={{ flex: 1, background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, padding: '10px 8px', textAlign: 'center' }}>
                          <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 10, letterSpacing: '1.5px', textTransform: 'uppercase', fontWeight: 700, marginBottom: 4 }}>Result</div>
                          <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: 700 }}>
                            {winningNumber !== undefined ? winningNumber : ''}{winningColor ? ` ${winningColor}` : ''}
                          </div>
                        </div>
                      )}
                      {(selectedNumbers.length > 0 || selectedColor) && (
                        <div style={{ flex: 1, background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, padding: '10px 8px', textAlign: 'center' }}>
                          <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 10, letterSpacing: '1.5px', textTransform: 'uppercase', fontWeight: 700, marginBottom: 4 }}>You Picked</div>
                          <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: 700 }}>
                            {selectedNumbers.join(', ')}{selectedColor ? ` ${selectedColor}` : ''}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {/* CTA Button */}
                  <motion.button
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.65 }}
                    whileHover={{ scale: 1.025 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={onClose}
                    style={{
                      marginTop: 6,
                      width: '100%',
                      padding: '15px 0',
                      borderRadius: 14,
                      border: result === 'loss' ? '1px solid rgba(255,255,255,0.14)' : 'none',
                      background: t.btnBg,
                      color: t.btnColor,
                      cursor: 'pointer',
                      fontFamily: "'Bebas Neue','Impact',sans-serif",
                      fontSize: 20,
                      letterSpacing: 4,
                      textTransform: 'uppercase',
                      boxShadow: t.btnShadow,
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    {result !== 'loss' && (
                      <motion.div
                        style={{
                          position: 'absolute', top: 0, width: '50%', height: '100%',
                          background: 'linear-gradient(90deg,transparent,rgba(255,255,255,0.15),transparent)',
                          transform: 'skewX(-10deg)',
                        }}
                        animate={{ left: ['-60%', '180%'] }}
                        transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 1, ease: 'easeInOut' }}
                      />
                    )}
                    {t.btnText}
                  </motion.button>
                </motion.div>

              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}