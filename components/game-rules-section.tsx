'use client'

export function GameRulesSection() {
  return (
    <div className="space-y-4 pb-4">
      {/* Section Header */}
      <div className="flex items-center gap-2 px-1">
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
          <span className="material-symbols-outlined text-primary text-base" style={{ fontVariationSettings: "'FILL' 1" }}>
            rule
          </span>
        </div>
        <h2 className="text-sm font-heading font-bold text-foreground tracking-tight">Game Rules & Info</h2>
      </div>

      <div className="space-y-3">
        {/* Winning */}
        <div className="p-4 rounded-2xl bg-card border border-border border-l-4 overflow-hidden relative shadow-sm" style={{ borderLeftColor: '#16A34A' }}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#16A34A]/5 rounded-bl-full -z-10" />
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-[#16A34A]/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-[#16A34A] text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                check_circle
              </span>
            </div>
            <h3 className="font-bold text-foreground text-sm tracking-tight">How to WIN</h3>
          </div>
          <ul className="space-y-2">
            {['Land on 3x, 5x multipliers for big wins', 'Start with small bets and increase gradually', 'Use referral bonuses to maximize plays'].map((text, i) => (
              <li key={i} className="flex gap-2.5 items-start">
                <span className="material-symbols-outlined text-[#16A34A] text-[14px] mt-0.5" style={{ fontVariationSettings: "'wght' 700" }}>check</span>
                <p className="text-xs text-muted-foreground font-medium leading-relaxed">{text}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* Losing */}
        <div className="p-4 rounded-2xl bg-card border border-border border-l-4 overflow-hidden relative shadow-sm" style={{ borderLeftColor: '#DC2626' }}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#DC2626]/5 rounded-bl-full -z-10" />
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-[#DC2626]/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-[#DC2626] text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                cancel
              </span>
            </div>
            <h3 className="font-bold text-foreground text-sm tracking-tight">How to LOSE</h3>
          </div>
          <ul className="space-y-2">
            {['Landing on 0.5x reduces your bet by 50%', 'Over-betting beyond your wallet limits', 'Chasing losses by doubling bets rapidly'].map((text, i) => (
              <li key={i} className="flex gap-2.5 items-start">
                <span className="material-symbols-outlined text-[#DC2626] text-[14px] mt-0.5" style={{ fontVariationSettings: "'wght' 700" }}>close</span>
                <p className="text-xs text-muted-foreground font-medium leading-relaxed">{text}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* Policies */}
        <div className="p-4 rounded-2xl bg-card border border-border border-l-4 overflow-hidden relative shadow-sm" style={{ borderLeftColor: '#F97316' }}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -z-10" />
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                info
              </span>
            </div>
            <h3 className="font-bold text-foreground text-sm tracking-tight">Important Policies</h3>
          </div>
          <div className="space-y-3.5">
            <div>
              <p className="text-[10px] font-bold text-foreground uppercase tracking-widest mb-1 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                Game Mechanics
              </p>
              <p className="text-xs text-muted-foreground font-medium leading-relaxed pl-3 border-l-2 border-border ml-[3px]">
                All games use RNG. Results are instant. Min bet: ₹10.
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-foreground uppercase tracking-widest mb-1 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                Withdrawals
              </p>
              <p className="text-xs text-muted-foreground font-medium leading-relaxed pl-3 border-l-2 border-border ml-[3px]">
                Minimum withdrawal is ₹100. Processed instantly for verified accounts.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
