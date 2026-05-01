'use client'

import { motion } from 'framer-motion'
import { Trophy, Medal } from 'lucide-react'

interface LeaderboardEntry {
  rank: number
  name: string
  referrals: number
  earnings: number
}

const fakeLeaders: LeaderboardEntry[] = [
  { rank: 1, name: 'Rajesh Kumar', referrals: 342, earnings: 6840 },
  { rank: 2, name: 'Priya Sharma', referrals: 289, earnings: 5780 },
  { rank: 3, name: 'Amit Patel', referrals: 256, earnings: 5120 },
  { rank: 4, name: 'Neha Gupta', referrals: 198, earnings: 3960 },
  { rank: 5, name: 'Vikram Singh', referrals: 167, earnings: 3340 },
  { rank: 6, name: 'Anjali Verma', referrals: 145, earnings: 2900 },
  { rank: 7, name: 'Rohan Desai', referrals: 128, earnings: 2560 },
]

// Premium light mode rank colors
const rankColors: Record<number, string> = {
  1: '#F59E0B', // Bright Gold
  2: '#9CA3AF', // Silver/Gray
  3: '#D97706', // Bronze/Orange
}

export function LeaderboardSection() {
  const getRankBadge = (rank: number) => {
    if (rank === 1) return <Trophy className="w-4 h-4" style={{ color: '#F59E0B' }} />
    if (rank === 2) return <Medal className="w-4 h-4" style={{ color: '#9CA3AF' }} />
    if (rank === 3) return <Medal className="w-4 h-4" style={{ color: '#D97706' }} />
    return <span className="font-bold text-muted-foreground text-xs">#{rank}</span>
  }

  return (
    <div className="space-y-3">
      {/* Section Header */}
      <div className="flex items-center gap-2 px-1">
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
          <span className="material-symbols-outlined text-primary text-base" style={{ fontVariationSettings: "'FILL' 1" }}>
            leaderboard
          </span>
        </div>
        <h2 className="text-sm font-heading font-bold text-foreground tracking-tight">Top Referrers</h2>
      </div>

      <div className="rounded-2xl overflow-hidden border border-border bg-card shadow-sm">
        {/* Table Header */}
        <div className="p-3 grid grid-cols-12 gap-2 border-b border-border bg-secondary/50">
          <div className="col-span-2 text-[9px] font-bold text-muted-foreground uppercase tracking-widest text-center">Rank</div>
          <div className="col-span-6 text-[9px] font-bold text-muted-foreground uppercase tracking-widest pl-1">Player</div>
          <div className="col-span-4 text-[9px] font-bold text-muted-foreground uppercase tracking-widest text-right">Earned</div>
        </div>

        {/* Table List */}
        <div className="bg-card">
          {fakeLeaders.map((leader, index) => {
            const isTop3 = leader.rank <= 3
            const bgColor = rankColors[leader.rank]
            
            return (
              <motion.div
                key={leader.rank}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className="p-3.5 grid grid-cols-12 gap-2 items-center border-b border-border last:border-0"
                style={isTop3 ? { background: `${bgColor}08` } : {}}
              >
                {/* Rank Badge */}
                <div className="col-span-2 flex justify-center">
                  <div
                    className="w-8 h-8 rounded-[10px] flex items-center justify-center shadow-sm"
                    style={isTop3 
                      ? { background: 'white', border: `1.5px solid ${bgColor}40` } 
                      : { background: 'var(--secondary)', border: '1px solid var(--border)' }
                    }
                  >
                    {getRankBadge(leader.rank)}
                  </div>
                </div>

                {/* Player Info */}
                <div className="col-span-6 flex items-center gap-3 overflow-hidden">
                  <div className="w-9 h-9 rounded-xl bg-secondary border border-border flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-base text-muted-foreground" style={{ fontVariationSettings: "'FILL' 1" }}>
                      person
                    </span>
                  </div>
                  <div className="truncate flex flex-col justify-center">
                    <p className="font-bold text-sm text-foreground truncate leading-tight">{leader.name}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <span className="material-symbols-outlined text-[10px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>group</span>
                      <p className="text-[10px] font-semibold text-muted-foreground">{leader.referrals}</p>
                    </div>
                  </div>
                </div>

                {/* Earnings */}
                <div className="col-span-4 flex flex-col items-end justify-center">
                  <p className="font-bold text-sm font-heading tracking-tight" style={{ color: isTop3 ? bgColor : 'var(--foreground)' }}>
                    ₹{leader.earnings.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[9px] font-bold text-brand-green uppercase tracking-wider mt-0.5">Paid</p>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
