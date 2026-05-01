'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { TopAppBar } from '@/components/top-app-bar'
import { BottomNav } from '@/components/bottom-nav'
import { AnimatedList, AnimatedListItem } from '@/components/ui/animated-list'
import { WalletProvider } from '@/lib/wallet-context'
import { UserProvider, useUser } from '@/lib/user-context'

const games = [
  {
    id: 'aviator',
    title: 'Aviator',
    subtitle: 'Unlimited Multi',
    image: '/assets/aviator.png',
    href: '/games/aviator',
    color: '#10B981',
    darkColor: '#059669',
    players: 14500,
  },
  {
    id: 'ludo-dice',
    title: 'Ludo Dice',
    subtitle: 'Roll & Multiply',
    image: '/assets/dice.png',
    href: '/games/ludo-dice',
    color: '#F5A623',
    darkColor: '#D97706',
    players: 12800,
  },
  {
    id: 'color-predict',
    title: 'Color Predict',
    subtitle: '3× Instant Win',
    image: '/assets/color-predit.png',
    href: '/games/color-prediction',
    color: '#00ADB5',
    darkColor: '#007A80',
    players: 11200,
  },
  {
    id: 'plinko',
    title: 'Plinko',
    subtitle: 'Win up to 9×',
    image: '/assets/plinko.png',
    href: '/games/plinko',
    color: '#A855F7',
    darkColor: '#7C3AED',
    players: 13600,
  },
  {
    id: 'mines',
    title: 'Mines',
    subtitle: 'Find the Diamonds',
    image: '/assets/mine.png',
    href: '/games/mines',
    color: '#EF4444',
    darkColor: '#DC2626',
    players: 15300,
  },
]

const recentWinners = [
  { name: 'Rajesh K.', game: 'Aviator', amount: '+₹2,450', color: '#10B981', icon: 'flight_takeoff', badge: '/assets/top_1-4e868024.png' },
  { name: 'Priya S.', game: 'Plinko', amount: '+₹1,200', color: '#A855F7', icon: 'south', badge: '/assets/top_2-7d8a7364.png' },
  { name: 'Amit D.', game: 'Ludo Dice', amount: '+₹890', color: '#F5A623', icon: 'casino', badge: '/assets/top_3-d324faac.png' },
]

function HomeContent() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [activePlayers, setActivePlayers] = useState<Record<string, number>>({})

  useEffect(() => {
    setMounted(true)
    const initial: Record<string, number> = {}
    games.forEach(g => { initial[g.id] = g.players + Math.floor(Math.random() * 3000) })
    setActivePlayers(initial)

    const interval = setInterval(() => {
      setActivePlayers(prev => {
        const updated = { ...prev }
        games.forEach(g => {
          const change = Math.floor(Math.random() * 300) - 150
          updated[g.id] = Math.max(10000, (prev[g.id] || g.players) + change)
        })
        return updated
      })
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const handlePlay = (href: string) => {
    router.push(href)
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <TopAppBar />

      <main className="flex-1 pt-20 pb-nav px-page overflow-y-auto space-y-6">
        {/* SEO H1 - Visually Hidden */}
        <h1 className="sr-only">WinPay - India’s #1 Real Cash Earning & Betting App</h1>

        {/* Hero Promo Banner */}
        <Link href="/wallet/deposit" className="block w-full">
          <img
            src="/assets/banner/home.webp"
            alt="WinPay App Download Banner - ₹225 Free Paytm Cash"
            className="w-full h-auto object-contain rounded-2xl shadow-sm"
            loading="eager"
          />
        </Link>

        {/* SEO Trust Bar */}
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[10px] font-bold text-muted-foreground uppercase tracking-wider bg-card border border-border py-3 px-2 rounded-xl shadow-sm">
          <span className="flex items-center gap-1"><span className="text-brand-green">✅</span> 50 Lakh+ Users</span>
          <span className="flex items-center gap-1"><span className="text-brand-orange">⚡</span> Instant Withdrawal</span>
          <span className="flex items-center gap-1"><span className="text-blue-500">🔒</span> 100% Secure</span>
        </div>

        {/* Section Header */}
        <div className="flex items-center justify-between px-1">
          <h2 className="font-heading text-base font-semibold text-foreground">Popular Games on WinPay</h2>
          <span className="section-label">VIEW ALL</span>
        </div>

        {/* Game Grid */}
        <div className="grid grid-cols-2 gap-4 -mt-2">
          {mounted ? (
            games.map((game, index) => (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: index * 0.08,
                  duration: 0.45,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group flex flex-col"
                onClick={() => handlePlay(game.href)}
              >
                {/* Game Card Image */}
                <div 
                  className="relative aspect-[1/1] rounded-3xl overflow-hidden cursor-pointer border border-border bg-card shadow-sm group-hover:shadow-md transition-all duration-300"
                >
                  <img
                    src={game.image}
                    alt={`${game.title} - WinPay Real Money Game`}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    loading={index < 2 ? "eager" : "lazy"}
                  />
                  
                  {/* Live Players Badge */}
                  <div className="absolute top-2.5 left-2.5 z-10">
                    <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10">
                      <div className="w-1.5 h-1.5 rounded-full pulse-dot" style={{ background: game.color }} />
                      <span className="text-[9px] font-bold text-white uppercase tracking-wider">
                        {(activePlayers[game.id] || game.players).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Game Info Below Image */}
                <div className="mt-3 px-1 space-y-2.5">
                  <div className="flex flex-col">
                    <h4 className="font-heading text-sm font-bold text-foreground leading-tight">
                      {game.title}
                    </h4>
                    <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                      {game.subtitle}
                    </span>
                  </div>
                  
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    className="w-full py-2.5 rounded-xl text-white text-[11px] font-bold uppercase tracking-wider transition-all duration-200 shadow-lg shadow-primary/10"
                    style={{
                      background: `linear-gradient(135deg, ${game.color}, ${game.darkColor})`,
                    }}
                  >
                    Play Now
                  </motion.button>
                </div>
              </motion.div>
            ))
          ) : (
            Array(6).fill(0).map((_, i) => (
              <div key={i} className="flex flex-col gap-3">
                <div className="aspect-[1/1] rounded-3xl bg-muted animate-pulse border border-border" />
                <div className="space-y-2 px-1">
                  <div className="h-4 w-2/3 bg-muted rounded-full animate-pulse" />
                  <div className="h-3 w-1/3 bg-muted rounded-full animate-pulse" />
                  <div className="h-9 w-full bg-muted rounded-xl animate-pulse mt-1" />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Recent Winners */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.4 }}
        >
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            {/* Section header */}
            <div className="px-4 pt-4 pb-3 flex items-center justify-between">
              <h4 className="font-heading text-sm font-semibold text-foreground flex items-center gap-2">
                <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1", color: 'var(--brand-gold)' }}>
                  emoji_events
                </span>
                Recent Winners
              </h4>
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-brand-green-soft">
                <div className="w-1.5 h-1.5 rounded-full bg-brand-green pulse-dot" />
                <span className="text-[9px] font-bold" style={{ color: 'var(--brand-green)' }}>Live</span>
              </div>
            </div>

            {/* Winners list */}
            <AnimatedList className="flex flex-col">
              {recentWinners.map((winner, i) => (
                <AnimatedListItem key={i} delay={i * 0.12}>
                  <div className="flex items-center justify-between px-4 py-3 border-t border-border last:border-0">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center"
                        style={{ background: `${winner.color}12` }}
                      >
                        <span
                          className="material-symbols-outlined text-base"
                          style={{ color: winner.color, fontVariationSettings: "'FILL' 1" }}
                        >
                          {winner.icon}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-bold text-foreground">{winner.name}</p>
                          <img src={winner.badge} alt="Rank" className="w-5 h-5 object-contain drop-shadow-md" />
                        </div>
                        <p className="text-[11px] text-muted-foreground">{winner.game}</p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold tracking-tight" style={{ color: 'var(--brand-green)' }}>
                      {winner.amount}
                    </span>
                  </div>
                </AnimatedListItem>
              ))}
            </AnimatedList>
          </div>
        </motion.section>

        {/* SEO Section: How It Works & Why Us */}
        <section className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-6 mt-6">
          <div>
            <h3 className="text-lg font-heading font-bold text-foreground mb-3 flex items-center gap-2">
              <span className="text-primary">📱</span> Kaise Kaam Karta Hai?
            </h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">1</div>
                <div>
                  <p className="text-sm font-bold text-foreground">Register karo (30 sec)</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Sirf mobile number se — koi document nahi</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-brand-green/10 text-brand-green flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">2</div>
                <div>
                  <p className="text-sm font-bold text-foreground">₹225 Cash Pao</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Turant aapke WinPay wallet mein credit</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">3</div>
                <div>
                  <p className="text-sm font-bold text-foreground">Games Khelo & Jeeto</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Color Prediction, Lottery, Spin & Win aur bahut kuch</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-brand-orange/10 text-brand-orange flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">4</div>
                <div>
                  <p className="text-sm font-bold text-foreground">Paytm/UPI Mein Nikalo</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Minimum ₹100 se instant withdrawal</p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-5">
            <h3 className="text-lg font-heading font-bold text-foreground mb-3 flex items-center gap-2">
              <span className="text-primary">⭐</span> Kyu Chune WinPay?
            </h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-sm">
                <span className="text-brand-green">🥇</span>
                <div><span className="font-bold text-foreground">India ka Most Trusted:</span> <span className="text-muted-foreground text-xs block">50 Lakh+ logon ka bharosa</span></div>
              </li>
              <li className="flex items-start gap-2 text-sm">
                <span className="text-brand-green">💰</span>
                <div><span className="font-bold text-foreground">Sabse Bada Bonus (₹225):</span> <span className="text-muted-foreground text-xs block">Koi deposit nahi, koi conditions nahi</span></div>
              </li>
              <li className="flex items-start gap-2 text-sm">
                <span className="text-brand-green">⚡</span>
                <div><span className="font-bold text-foreground">Instant Paytm Withdrawal:</span> <span className="text-muted-foreground text-xs block">2 minute mein paisa account mein</span></div>
              </li>
              <li className="flex items-start gap-2 text-sm">
                <span className="text-brand-green">🔒</span>
                <div><span className="font-bold text-foreground">RNG Certified & 100% Fair:</span> <span className="text-muted-foreground text-xs block">Transparent gameplay, koi manipulation nahi</span></div>
              </li>
            </ul>
          </div>
        </section>

        {/* CTA Button */}
        <div className="pt-2 pb-8">
          <Link href="/register" className="block">
            <motion.div
              whileTap={{ scale: 0.95 }}
              className="w-full py-4 rounded-2xl bg-primary text-white font-bold tracking-widest uppercase flex items-center justify-center gap-3 shadow-[0_4px_16px_rgba(249,115,22,0.3)] relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
              🚀 Abhi Register Karo — FREE ₹225 Pao
            </motion.div>
          </Link>
        </div>

        {/* SEO Content Section */}
        <section className="px-1 py-4 space-y-4 text-muted-foreground border-t border-border/50">
          <h2 className="text-sm font-bold text-foreground">Why Choose WinPay for Online Gaming?</h2>
          <p className="text-[11px] leading-relaxed">
            WinPay is the premier destination for online betting and fantasy gaming in India. 
            Download the <strong>WinPay app</strong> today to experience instant withdrawals, 
            secure bank transfers, and a wide variety of real cash games.
          </p>
          
          <h3 className="text-xs font-bold text-foreground">Secure Payments & Paytm Withdrawals</h3>
          <p className="text-[11px] leading-relaxed">
            We offer the fastest <strong>Paytm cash withdrawal</strong> in the industry. 
            Your winnings are safe with our encrypted payment gateway, ensuring WinPay is the 
            most trusted betting app India 2025 has to offer.
          </p>

          <h2 className="text-sm font-bold text-foreground">How to Download & Register on WinPay App</h2>
          <ul className="text-[11px] space-y-2 list-disc pl-4">
            <li>Visit <strong>WinPay.online</strong> and click on Download WinPay APK.</li>
            <li>Enable 'Install from Unknown Sources' in your Android settings.</li>
            <li>Register with your mobile number to get an <strong>instant ₹225 bonus</strong>.</li>
            <li>Start playing <em>Teen Patti</em>, <em>Slots</em>, and <em>Mines</em> to win real money.</li>
          </ul>
        </section>
      </main>

      <BottomNav />
    </div>
  )
}

export default function Home() {
  return (
    <WalletProvider>
      <UserProvider>
        <HomeContent />
      </UserProvider>
    </WalletProvider>
  )
}
