# PaisaWin — Referral System Complete Guide

> Direct referral only · ₹22 bonus on referee's first deposit · Bonus = bet only, not withdrawable

---

## 1. How It Works

```
User A registers → gets unique refer code (= their MongoDB _id)
User A shares link: https://paisawin.com/register?ref=USER_A_ID

User B opens link → registers → referredBy = USER_A_ID saved
User B makes first deposit → webhook confirms payment
→ User A gets ₹22 added to bonus_balance
→ User B gets ₹22 added to bonus_balance (welcome bonus)

Bonus balance = bet only, cannot withdraw
Main balance  = deposit + winnings, can withdraw
```

---

## 2. Wallet Model Update

### `lib/models/Wallet.ts` — Add bonus_balance

```typescript
import mongoose, { Schema, Document, Model } from 'mongoose'

export interface ITransaction {
  type: 'deposit' | 'withdraw' | 'bet' | 'win' | 'referral_bonus' | 'registration_bonus'
  amount: number
  balanceType: 'main' | 'bonus'       // ← NEW: which balance was affected
  status: 'pending' | 'completed' | 'failed'
  orderId?: string
  game?: string
  utrNumber?: string
  note?: string
  createdAt: Date
}

export interface IWallet extends Document {
  userId: string
  mobile: string
  balance: number           // main balance — deposit + winnings
  bonusBalance: number      // ← NEW: refer bonus — bet only
  totalProfit: number
  totalDeposited: number
  totalWithdrawn: number
  hasDeposited: boolean
  transactions: ITransaction[]
}

const TransactionSchema = new Schema<ITransaction>({
  type:        { type: String, enum: ['deposit','withdraw','bet','win','referral_bonus','registration_bonus'], required: true },
  amount:      { type: Number, required: true },
  balanceType: { type: String, enum: ['main','bonus'], default: 'main' },
  status:      { type: String, enum: ['pending','completed','failed'], default: 'completed' },
  orderId:     String,
  game:        String,
  utrNumber:   String,
  note:        String,
  createdAt:   { type: Date, default: Date.now },
}, { _id: true })

const WalletSchema = new Schema<IWallet>({
  userId:         { type: String, required: true, unique: true, index: true },
  mobile:         { type: String, required: true },
  balance:        { type: Number, default: 0, min: 0 },
  bonusBalance:   { type: Number, default: 0, min: 0 },   // ← NEW
  totalProfit:    { type: Number, default: 0 },
  totalDeposited: { type: Number, default: 0 },
  totalWithdrawn: { type: Number, default: 0 },
  hasDeposited:   { type: Boolean, default: false },
  transactions:   { type: [TransactionSchema], default: [] },
}, { timestamps: true })

export const Wallet: Model<IWallet> =
  mongoose.models.Wallet || mongoose.model<IWallet>('Wallet', WalletSchema)
```

---

## 3. User Model Update

### `lib/models/User.ts` — referredBy + referralCount

```typescript
import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId
  mobile: string
  name: string
  avatar: string
  referredBy?: string        // userId of who referred them
  referralCount: number      // how many people they referred
  totalReferralEarned: number // total ₹ earned from referrals
  totalGames: number
  totalWins: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<IUser>({
  mobile:               { type: String, required: true, unique: true, index: true },
  name:                 { type: String, required: true, default: 'Player' },
  avatar:               { type: String, default: '/avatar.jpg' },
  referredBy:           { type: String, default: null },
  referralCount:        { type: Number, default: 0 },
  totalReferralEarned:  { type: Number, default: 0 },
  totalGames:           { type: Number, default: 0 },
  totalWins:            { type: Number, default: 0 },
  isActive:             { type: Boolean, default: true },
}, { timestamps: true })

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema)
```

---

## 4. Referral Constants

### `lib/constants.ts`

```typescript
export const REFERRAL_BONUS   = 22   // ₹ referrer gets
export const WELCOME_BONUS    = 22   // ₹ new user gets on first deposit
```

---

## 5. Register API — Save referredBy

### `app/api/auth/register/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { User } from '@/lib/models/User'
import { Wallet } from '@/lib/models/Wallet'

export async function POST(req: NextRequest) {
  try {
    const { mobile, name, referCode } = await req.json()
    // referCode = userId of referrer (from URL ?ref=USER_ID)

    await connectDB()

    // Check if user already exists
    const existing = await User.findOne({ mobile })
    if (existing) {
      return NextResponse.json({ error: 'Mobile already registered' }, { status: 400 })
    }

    // Validate referCode if provided
    let referredBy: string | null = null
    if (referCode) {
      const referrer = await User.findById(referCode)
      if (referrer) {
        referredBy = referCode
      }
      // If invalid referCode — silently ignore, don't block registration
    }

    // Create user — MongoDB _id is their refer code
    const user = await User.create({
      mobile,
      name: name || 'Player',
      referredBy,
    })

    // Create wallet
    await Wallet.create({
      userId: user._id.toString(),
      mobile,
    })

    return NextResponse.json({
      success: true,
      userId: user._id.toString(),
      referCode: user._id.toString(), // their own refer code
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
```

---

## 6. Webhook — Credit Referral Bonus on First Deposit

### `app/api/webhook/lgpay/route.ts` — updated section

```typescript
import { connectDB } from '@/lib/mongodb'
import { Order } from '@/lib/models/Order'
import { Wallet } from '@/lib/models/Wallet'
import { User } from '@/lib/models/User'
import { REFERRAL_BONUS, WELCOME_BONUS } from '@/lib/constants'

// Inside your webhook POST handler, after signature verification:

await connectDB()

const order = await Order.findOneAndUpdate(
  { orderId: data.order_sn },
  {
    status:             data.status === '1' ? 'completed' : 'failed',
    lgTradeNo:          data.trade_no,
    lgStatus:           data.status,
    webhookReceivedAt:  new Date(),
  },
  { new: true }
)

if (!order) return new Response('OK')

// Only process if payment succeeded and not already credited
if (data.status === '1' && !order.creditedToWallet) {

  // 1. Credit main balance to payer
  const payerWallet = await Wallet.findOneAndUpdate(
    { userId: order.userId },
    {
      $inc: {
        balance:        order.amount,
        totalDeposited: order.amount,
      },
      $set: { hasDeposited: true },
      $push: {
        transactions: {
          type:        'deposit',
          amount:      order.amount,
          balanceType: 'main',
          status:      'completed',
          orderId:     order.orderId,
          note:        'Deposit via LGPay',
        }
      }
    },
    { new: true }
  )

  // 2. Check if this is first deposit
  const isFirstDeposit = payerWallet &&
    payerWallet.totalDeposited === order.amount // only this deposit so far

  if (isFirstDeposit) {
    const payerUser = await User.findById(order.userId)

    // 2a. Welcome bonus to new user
    await Wallet.findOneAndUpdate(
      { userId: order.userId },
      {
        $inc: { bonusBalance: WELCOME_BONUS },
        $push: {
          transactions: {
            type:        'registration_bonus',
            amount:      WELCOME_BONUS,
            balanceType: 'bonus',
            status:      'completed',
            note:        'Welcome bonus on first deposit',
          }
        }
      }
    )

    // 2b. Referral bonus to referrer
    if (payerUser?.referredBy) {
      await Wallet.findOneAndUpdate(
        { userId: payerUser.referredBy },
        {
          $inc: { bonusBalance: REFERRAL_BONUS },
          $push: {
            transactions: {
              type:        'referral_bonus',
              amount:      REFERRAL_BONUS,
              balanceType: 'bonus',
              status:      'completed',
              note:        `Referral bonus — ${payerUser.mobile} made first deposit`,
            }
          }
        }
      )

      // Update referrer stats
      await User.findByIdAndUpdate(payerUser.referredBy, {
        $inc: {
          referralCount:       1,
          totalReferralEarned: REFERRAL_BONUS,
        }
      })
    }
  }

  // 3. Mark order as credited
  await Order.findOneAndUpdate(
    { orderId: data.order_sn },
    { creditedToWallet: true }
  )
}

return new Response('OK')
```

---

## 7. Wallet Balance API — Return Both Balances

### `app/api/wallet/balance/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Wallet } from '@/lib/models/Wallet'

export async function GET(req: NextRequest) {
  try {
    const userId = req.headers.get('x-user-id')
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    await connectDB()

    let wallet = await Wallet.findOne({ userId })
    if (!wallet) {
      wallet = await Wallet.create({ userId, mobile: '' })
    }

    return NextResponse.json({
      balance:      wallet.balance,       // main — can withdraw
      bonusBalance: wallet.bonusBalance,  // bonus — bet only
      totalDeposited:  wallet.totalDeposited,
      totalWithdrawn:  wallet.totalWithdrawn,
      hasDeposited:    wallet.hasDeposited,
      transactions:    wallet.transactions.slice(-50).reverse(),
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
```

---

## 8. Referrals Profile API — Real Time

### `app/api/user/referrals/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { User } from '@/lib/models/User'
import { Wallet } from '@/lib/models/Wallet'

export async function GET(req: NextRequest) {
  try {
    const userId = req.headers.get('x-user-id')
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    await connectDB()

    // Find all users referred by this user
    const referred = await User.find({ referredBy: userId })
      .select('mobile name createdAt')
      .sort({ createdAt: -1 })
      .lean()

    // Check which ones have deposited
    const referredIds = referred.map(u => u._id.toString())
    const wallets = await Wallet.find({
      userId: { $in: referredIds },
      hasDeposited: true,
    }).select('userId').lean()

    const depositedSet = new Set(wallets.map(w => w.userId))

    const referralList = referred.map(u => ({
      mobile:       u.mobile.replace(/(\d{2})\d{6}(\d{2})/, '$1******$2'), // mask
      joinedAt:     u.createdAt,
      hasDeposited: depositedSet.has(u._id.toString()),
      bonusEarned:  depositedSet.has(u._id.toString()) ? REFERRAL_BONUS : 0,
    }))

    // Referrer's own stats
    const referrer = await User.findById(userId).select('referralCount totalReferralEarned').lean()

    return NextResponse.json({
      referCode:          userId,                    // their refer code = their _id
      referLink:          `https://paisawin.com/register?ref=${userId}`,
      totalReferred:      referralList.length,
      totalConverted:     referralList.filter(r => r.hasDeposited).length,
      totalBonusEarned:   referrer?.totalReferralEarned || 0,
      referrals:          referralList,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
```

---

## 9. Bet API — Use Bonus Balance First

### `app/api/game/bet/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Wallet } from '@/lib/models/Wallet'
import { GameSession } from '@/lib/models/GameSession'

export async function POST(req: NextRequest) {
  try {
    const { betAmount, game } = await req.json()
    const userId = req.headers.get('x-user-id')
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    await connectDB()

    const wallet = await Wallet.findOne({ userId })
    if (!wallet) return NextResponse.json({ error: 'Wallet not found' }, { status: 404 })

    const totalAvailable = wallet.balance + wallet.bonusBalance
    if (totalAvailable < betAmount) {
      return NextResponse.json({ error: 'Insufficient balance' }, { status: 400 })
    }

    // Use bonus balance first, then main
    let bonusUsed = 0
    let mainUsed  = 0

    if (wallet.bonusBalance >= betAmount) {
      bonusUsed = betAmount
    } else {
      bonusUsed = wallet.bonusBalance
      mainUsed  = betAmount - bonusUsed
    }

    // Deduct from wallet
    await Wallet.findOneAndUpdate(
      { userId },
      {
        $inc: {
          bonusBalance: -bonusUsed,
          balance:      -mainUsed,
        },
        $push: {
          transactions: {
            type:        'bet',
            amount:      betAmount,
            balanceType: bonusUsed > 0 ? 'bonus' : 'main',
            status:      'completed',
            game,
            note:        `Bet placed — bonus: ₹${bonusUsed}, main: ₹${mainUsed}`,
          }
        }
      }
    )

    return NextResponse.json({
      success:    true,
      bonusUsed,
      mainUsed,
      newBalance:      wallet.balance - mainUsed,
      newBonusBalance: wallet.bonusBalance - bonusUsed,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
```

---

## 10. Frontend — Profile Refer Section (Real Time)

### `components/ReferSection.tsx`

```tsx
'use client'
import { useEffect, useState } from 'react'

interface Referral {
  mobile: string
  joinedAt: string
  hasDeposited: boolean
  bonusEarned: number
}

interface ReferData {
  referCode: string
  referLink: string
  totalReferred: number
  totalConverted: number
  totalBonusEarned: number
  referrals: Referral[]
}

export default function ReferSection({ userId }: { userId: string }) {
  const [data, setData]       = useState<ReferData | null>(null)
  const [copied, setCopied]   = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/user/referrals', {
      headers: { 'x-user-id': userId }
    })
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
  }, [userId])

  const copyLink = () => {
    navigator.clipboard.writeText(data?.referLink || '')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) return <p>Loading referrals...</p>
  if (!data)   return <p>Failed to load</p>

  return (
    <div style={{ padding: '1rem' }}>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: '1.5rem' }}>
        <div style={{ background: '#f5f5f5', borderRadius: 8, padding: '1rem', textAlign: 'center' }}>
          <div style={{ fontSize: 11, color: '#666' }}>Total Referred</div>
          <div style={{ fontSize: 24, fontWeight: 600 }}>{data.totalReferred}</div>
        </div>
        <div style={{ background: '#f5f5f5', borderRadius: 8, padding: '1rem', textAlign: 'center' }}>
          <div style={{ fontSize: 11, color: '#666' }}>Converted</div>
          <div style={{ fontSize: 24, fontWeight: 600 }}>{data.totalConverted}</div>
        </div>
        <div style={{ background: '#EAF3DE', borderRadius: 8, padding: '1rem', textAlign: 'center' }}>
          <div style={{ fontSize: 11, color: '#3B6D11' }}>Bonus Earned</div>
          <div style={{ fontSize: 24, fontWeight: 600, color: '#3B6D11' }}>₹{data.totalBonusEarned}</div>
        </div>
      </div>

      {/* Refer Link */}
      <div style={{ background: '#f5f5f5', borderRadius: 8, padding: '1rem', marginBottom: '1rem' }}>
        <div style={{ fontSize: 11, color: '#666', marginBottom: 6 }}>Your Refer Link</div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <code style={{ flex: 1, fontSize: 12, wordBreak: 'break-all', color: '#333' }}>
            {data.referLink}
          </code>
          <button
            onClick={copyLink}
            style={{
              padding: '6px 14px',
              fontSize: 12,
              border: '1px solid #ddd',
              borderRadius: 6,
              background: copied ? '#EAF3DE' : '#fff',
              color: copied ? '#3B6D11' : '#333',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
        <div style={{ fontSize: 11, color: '#888', marginTop: 6 }}>
          Invite karo → unki pehli deposit pe tum dono ko ₹22 bonus milega
        </div>
      </div>

      {/* Referral List */}
      {data.referrals.length === 0 ? (
        <p style={{ color: '#888', fontSize: 13, textAlign: 'center', padding: '2rem' }}>
          Abhi tak koi refer nahi kiya
        </p>
      ) : (
        <div>
          <div style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>Referred Users</div>
          {data.referrals.map((r, i) => (
            <div key={i} style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '10px 0',
              borderBottom: '1px solid #f0f0f0',
            }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{r.mobile}</div>
                <div style={{ fontSize: 11, color: '#888' }}>
                  {new Date(r.joinedAt).toLocaleDateString('en-IN')}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{
                  padding: '2px 10px',
                  borderRadius: 20,
                  fontSize: 11,
                  background: r.hasDeposited ? '#EAF3DE' : '#FAEEDA',
                  color: r.hasDeposited ? '#3B6D11' : '#854F0B',
                }}>
                  {r.hasDeposited ? `+₹${r.bonusEarned} earned` : 'Pending deposit'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
```

---

## 11. Register Page — Read ref from URL

### `app/register/page.tsx` — relevant part

```tsx
'use client'
import { useSearchParams } from 'next/navigation'

export default function RegisterPage() {
  const searchParams = useSearchParams()
  const refCode = searchParams.get('ref') // referrer's userId

  const handleRegister = async (mobile: string, name: string) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mobile,
        name,
        referCode: refCode || null,
      }),
    })
    const data = await res.json()
    // save userId, proceed to login
  }

  // ... rest of your register form
}
```

---

## 12. Withdrawal API — Block Bonus Balance

### `app/api/wallet/withdraw/route.ts` — validation

```typescript
// Before processing withdrawal, check:
const wallet = await Wallet.findOne({ userId })

// Withdrawal only from main balance
if (wallet.balance < withdrawAmount) {
  return NextResponse.json({
    error: 'Insufficient main balance. Bonus balance cannot be withdrawn.'
  }, { status: 400 })
}

// Deduct only from main balance
await Wallet.findOneAndUpdate(
  { userId },
  {
    $inc: { balance: -withdrawAmount },
    $push: {
      transactions: {
        type:        'withdraw',
        amount:      withdrawAmount,
        balanceType: 'main',
        status:      'pending',
        note:        'Withdrawal request',
      }
    }
  }
)
```

---

## 13. Security — Abuse Prevention

| Risk | Solution |
|------|----------|
| Fake accounts for self-refer | Referral bonus only on first deposit, not registration |
| Same device multiple accounts | Check IP + device fingerprint on register |
| Referrer refers themselves | Block if `referCode === newUserId` |
| Bonus withdrawal abuse | Bonus balance = bet only, never withdrawable |

### Self-refer block — add to register API:

```typescript
// Prevent self-referral
if (referCode && referCode === newUserId) {
  referredBy = null // silently ignore
}
```

---

## 14. API Quick Reference

| Route | Method | Kya karta hai |
|-------|--------|---------------|
| `/api/auth/register` | POST | Register + save referredBy |
| `/api/user/referrals` | GET | Real-time refer stats + list |
| `/api/wallet/balance` | GET | Main + bonus balance dono |
| `/api/game/bet` | POST | Bonus pehle use karo, phir main |
| `/api/wallet/withdraw` | POST | Sirf main balance se |
| `/api/webhook/lgpay` | POST | First deposit pe bonus credit |

---

## 15. Flow Summary

```
Register (/register?ref=USER_ID)
  └── referredBy = USER_ID saved in User

First Deposit (webhook confirmed)
  ├── Main balance +deposit amount
  ├── Bonus balance +₹22 (welcome — new user)
  └── Referrer bonus balance +₹22

Bet placed
  ├── Bonus balance used first
  └── Main balance used if bonus insufficient

Withdrawal
  └── Only from main balance — bonus blocked
```

---

*PaisaWin Referral System — Next.js · TypeScript · MongoDB*