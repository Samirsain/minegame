# 🍃 MongoDB Setup Guide — PaisaWin

> **Deep Analysis Result:** The project currently stores ALL critical data (wallet balance, transactions, user profiles, admin credentials, payment orders) in `localStorage`. This means data is lost on device change, has zero security, and payments cannot be reconciled server-side. This guide replaces that with a proper MongoDB backend.

---

## 📊 Project Analysis — What Needs MongoDB

| Layer | Current State | Problem |
|-------|--------------|---------|
| **Wallet** | `localStorage` | Lost on device change / clears |
| **Transactions** | `localStorage` | Cannot audit, no server truth |
| **User Profile** | Supabase Auth only (no DB table) | No custom fields stored |
| **Payment Orders** | Generated but never saved | Can't reconcile with LG Pay webhook |
| **Webhook Confirmations** | Only `console.log` | Money arrives but nothing is credited |
| **Admin Auth** | Client-side weak hash in `localStorage` | Anyone can forge admin session |
| **Game History** | In-memory only | Lost on refresh |
| **Withdrawals** | `localStorage` | No server-side record |
| **Referrals** | Likely `localStorage` | No cross-device tracking |

---

## 🗂️ MongoDB Collections Design

```
paisawin/
├── users          → player profiles, referrals, stats
├── wallets        → balance + transaction ledger per user
├── orders         → LGPay payment orders (created + confirmed)
├── withdrawals    → withdrawal requests + status
├── game_sessions  → game history per user
└── admin_sessions → server-side admin auth (NOT localStorage)
```

---

## 🚀 Step 1 — Create MongoDB Atlas Cluster

1. Go to **[https://cloud.mongodb.com](https://cloud.mongodb.com)** and sign up / log in
2. Click **"Build a Database"** → choose **M0 Free Tier**
3. Choose cloud provider: **AWS** → Region: `ap-south-1` (Mumbai, closest to India)
4. Cluster name: `paisawin-cluster`
5. Click **Create**

### 🔐 Create Database User
1. Go to **Database Access** → **Add New Database User**
2. Username: `paisawin-admin`
3. Password: generate a strong password (save it!)
4. Privileges: **Atlas admin** (or "Read and write to any database")
5. Click **Add User**

### 🌐 Whitelist Your IP
1. Go to **Network Access** → **Add IP Address**
2. For development: click **"Allow Access from Anywhere"** (`0.0.0.0/0`)
3. For production (Vercel): add Vercel's IP ranges or keep `0.0.0.0/0`

### 🔗 Get Connection String
1. Go to **Database** → click **Connect** on your cluster
2. Choose **"Drivers"** → Driver: **Node.js** → Version: **5.5 or later**
3. Copy the connection string. It looks like:
   ```
   mongodb+srv://paisawin-admin:<password>@paisawin-cluster.xxxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
4. Replace `<password>` with your actual password

---

## 🔧 Step 2 — Install Dependencies

Run this in your project root:

```bash
npm install mongoose
npm install --save-dev @types/mongoose
```

Or with pnpm (your lock file exists):
```bash
pnpm add mongoose
```

---

## 📁 Step 3 — Environment Variables

Add to your `.env.local`:

```env
# MongoDB
MONGODB_URI=mongodb+srv://paisawin-admin:YOUR_PASSWORD@paisawin-cluster.xxxxxx.mongodb.net/paisawin?retryWrites=true&w=majority
MONGODB_DB_NAME=paisawin

# Admin Secret (server-side only — NOT NEXT_PUBLIC_)
ADMIN_SECRET_KEY=your-super-secret-admin-key-min-32-chars
ADMIN_USERNAME=admin
ADMIN_PASSWORD_HASH=<bcrypt hash of your admin password>
```

> **⚠️ NEVER prefix MongoDB/Admin vars with `NEXT_PUBLIC_`** — they would be exposed to the browser.

---

## 🏗️ Step 4 — File Structure to Create

```
lib/
├── mongodb.ts              ← Connection singleton
├── models/
│   ├── User.ts             ← User profiles
│   ├── Wallet.ts           ← Balance + transactions
│   ├── Order.ts            ← LGPay payment orders
│   ├── Withdrawal.ts       ← Withdrawal requests
│   └── GameSession.ts      ← Game history
app/api/
├── user/
│   ├── profile/route.ts    ← GET/POST user profile
│   └── stats/route.ts      ← GET game stats
├── wallet/
│   ├── balance/route.ts    ← GET wallet balance
│   └── transactions/route.ts ← GET transaction history
├── orders/
│   └── route.ts            ← POST create + GET list
├── withdrawals/
│   └── route.ts            ← POST request + GET status
└── admin/
    ├── login/route.ts      ← Secure server-side admin auth
    └── users/route.ts      ← GET all users (admin only)
```

---

## 📝 Step 5 — Create the Files

All files are pre-built and ready. After running the install command, create these files:

### `lib/mongodb.ts` — Connection Singleton
```typescript
import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI!

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI is not defined in environment variables')
}

interface MongooseCache {
  conn: typeof mongoose | null
  promise: Promise<typeof mongoose> | null
}

declare global {
  var mongooseCache: MongooseCache | undefined
}

const cached: MongooseCache = global.mongooseCache ?? { conn: null, promise: null }
global.mongooseCache = cached

export async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn) return cached.conn

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
      dbName: process.env.MONGODB_DB_NAME || 'paisawin',
    })
  }

  cached.conn = await cached.promise
  return cached.conn
}
```

---

### `lib/models/User.ts` — User Model
```typescript
import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IUser extends Document {
  mobile: string           // "+919876543210"
  name: string
  avatar: string
  referralCode: string     // unique 6-char code
  referredBy?: string      // referral code of referrer
  totalGames: number
  totalWins: number
  winRate: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<IUser>({
  mobile:       { type: String, required: true, unique: true, index: true },
  name:         { type: String, required: true, default: 'Player' },
  avatar:       { type: String, default: '/gaming-avatar-cyberpunk-male.jpg' },
  referralCode: { type: String, required: true, unique: true },
  referredBy:   { type: String, default: null },
  totalGames:   { type: Number, default: 0 },
  totalWins:    { type: Number, default: 0 },
  winRate:      { type: Number, default: 0 },
  isActive:     { type: Boolean, default: true },
}, { timestamps: true })

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema)
```

---

### `lib/models/Wallet.ts` — Wallet + Transactions
```typescript
import mongoose, { Schema, Document, Model } from 'mongoose'

export interface ITransaction {
  type: 'deposit' | 'withdraw' | 'bet' | 'win' | 'referral_bonus' | 'registration_bonus'
  amount: number
  status: 'pending' | 'completed' | 'failed'
  orderId?: string
  game?: string
  utrNumber?: string
  paymentMethod?: 'upi' | 'bank'
  upiId?: string
  accountDetails?: string
  note?: string
  createdAt: Date
}

export interface IWallet extends Document {
  userId: string           // matches Supabase Auth user ID
  mobile: string
  balance: number
  totalProfit: number
  totalDeposited: number
  totalWithdrawn: number
  hasDeposited: boolean
  transactions: ITransaction[]
  updatedAt: Date
}

const TransactionSchema = new Schema<ITransaction>({
  type:           { type: String, enum: ['deposit','withdraw','bet','win','referral_bonus','registration_bonus'], required: true },
  amount:         { type: Number, required: true },
  status:         { type: String, enum: ['pending','completed','failed'], default: 'completed' },
  orderId:        String,
  game:           String,
  utrNumber:      String,
  paymentMethod:  String,
  upiId:          String,
  accountDetails: String,
  note:           String,
  createdAt:      { type: Date, default: Date.now },
}, { _id: true })

const WalletSchema = new Schema<IWallet>({
  userId:          { type: String, required: true, unique: true, index: true },
  mobile:          { type: String, required: true, index: true },
  balance:         { type: Number, default: 0, min: 0 },
  totalProfit:     { type: Number, default: 0 },
  totalDeposited:  { type: Number, default: 0 },
  totalWithdrawn:  { type: Number, default: 0 },
  hasDeposited:    { type: Boolean, default: false },
  transactions:    { type: [TransactionSchema], default: [] },
}, { timestamps: true })

export const Wallet: Model<IWallet> =
  mongoose.models.Wallet || mongoose.model<IWallet>('Wallet', WalletSchema)
```

---

### `lib/models/Order.ts` — Payment Orders
```typescript
import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IOrder extends Document {
  orderId: string          // ORD_timestamp_random
  userId?: string          // Supabase user ID (if known at creation)
  mobile?: string
  amount: number
  currency: string
  status: 'created' | 'pending' | 'completed' | 'failed'
  payUrl?: string          // LG Pay redirect URL
  lgTradeNo?: string       // LG Pay's trade number (from webhook)
  lgStatus?: string        // LG Pay status code
  webhookReceivedAt?: Date
  creditedToWallet: boolean
  createdAt: Date
  updatedAt: Date
}

const OrderSchema = new Schema<IOrder>({
  orderId:            { type: String, required: true, unique: true, index: true },
  userId:             { type: String, index: true },
  mobile:             String,
  amount:             { type: Number, required: true },
  currency:           { type: String, default: 'INR' },
  status:             { type: String, enum: ['created','pending','completed','failed'], default: 'created' },
  payUrl:             String,
  lgTradeNo:          String,
  lgStatus:           String,
  webhookReceivedAt:  Date,
  creditedToWallet:   { type: Boolean, default: false },
}, { timestamps: true })

export const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema)
```

---

### `lib/models/Withdrawal.ts` — Withdrawal Requests
```typescript
import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IWithdrawal extends Document {
  userId: string
  mobile: string
  amount: number
  method: 'upi' | 'bank'
  upiId?: string
  accountDetails?: string
  status: 'pending' | 'processing' | 'completed' | 'rejected'
  adminNote?: string
  utrNumber?: string
  processedAt?: Date
  createdAt: Date
}

const WithdrawalSchema = new Schema<IWithdrawal>({
  userId:         { type: String, required: true, index: true },
  mobile:         { type: String, required: true },
  amount:         { type: Number, required: true, min: 1 },
  method:         { type: String, enum: ['upi','bank'], required: true },
  upiId:          String,
  accountDetails: String,
  status:         { type: String, enum: ['pending','processing','completed','rejected'], default: 'pending' },
  adminNote:      String,
  utrNumber:      String,
  processedAt:    Date,
}, { timestamps: true })

export const Withdrawal: Model<IWithdrawal> =
  mongoose.models.Withdrawal || mongoose.model<IWithdrawal>('Withdrawal', WithdrawalSchema)
```

---

### `lib/models/GameSession.ts` — Game History
```typescript
import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IGameSession extends Document {
  userId: string
  game: 'aviator' | 'color_prediction' | 'ludo_dice' | 'mines' | 'plinko'
  betAmount: number
  won: boolean
  payout: number
  multiplier: number
  profit: number
  gameData?: Record<string, any>  // game-specific data (crash point, color, etc)
  createdAt: Date
}

const GameSessionSchema = new Schema<IGameSession>({
  userId:    { type: String, required: true, index: true },
  game:      { type: String, enum: ['aviator','color_prediction','ludo_dice','mines','plinko'], required: true },
  betAmount: { type: Number, required: true },
  won:       { type: Boolean, required: true },
  payout:    { type: Number, required: true },
  multiplier:{ type: Number, required: true },
  profit:    { type: Number, required: true },
  gameData:  { type: Schema.Types.Mixed },
}, { timestamps: true })

export const GameSession: Model<IGameSession> =
  mongoose.models.GameSession || mongoose.model<IGameSession>('GameSession', GameSessionSchema)
```

---

## 🔄 Step 6 — Update API Routes

### Update `app/api/create-order/route.ts`
After creating the Order model, add this to the POST handler to **persist the order**:

```typescript
// After validating amount, before calling LG Pay:
await connectDB()
await Order.create({
  orderId: orderSn,
  userId: req.headers.get('x-user-id') || undefined,  // pass from client
  amount,
  currency: 'INR',
  status: 'created',
})

// After getting payUrl from LG Pay:
await Order.findOneAndUpdate(
  { orderId: orderSn },
  { payUrl: lgPayResponse.data.pay_url, status: 'pending' }
)
```

### Update `app/api/webhook/lgpay/route.ts`
Replace the `console.log` block with:

```typescript
// After signature verification:
await connectDB()

const order = await Order.findOneAndUpdate(
  { orderId: data.order_sn },
  {
    status: data.status === '1' ? 'completed' : 'failed',
    lgTradeNo: data.trade_no,
    lgStatus: data.status,
    webhookReceivedAt: new Date(),
  },
  { new: true }
)

// Credit wallet if payment completed and not already credited
if (order && data.status === '1' && !order.creditedToWallet) {
  const wallet = await Wallet.findOneAndUpdate(
    { userId: order.userId },
    {
      $inc: { balance: order.amount, totalDeposited: order.amount },
      $set: { hasDeposited: true },
      $push: {
        transactions: {
          type: 'deposit',
          amount: order.amount,
          status: 'completed',
          orderId: order.orderId,
        }
      }
    },
    { new: true }
  )
  
  await Order.findOneAndUpdate(
    { orderId: data.order_sn },
    { creditedToWallet: true }
  )
}
```

---

## 🌐 Step 7 — New Wallet API Routes

### `app/api/wallet/balance/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Wallet } from '@/lib/models/Wallet'
import { supabase } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '')
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: { user } } = await supabase.auth.getUser(token)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    await connectDB()
    const wallet = await Wallet.findOne({ userId: user.id })

    if (!wallet) {
      // Create wallet on first access
      const newWallet = await Wallet.create({ userId: user.id, mobile: user.user_metadata?.mobile || '' })
      return NextResponse.json({ balance: 0, hasDeposited: false, transactions: [] })
    }

    return NextResponse.json({
      balance: wallet.balance,
      totalProfit: wallet.totalProfit,
      hasDeposited: wallet.hasDeposited,
      transactions: wallet.transactions.slice(0, 50), // last 50
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
```

---

## 🔐 Step 8 — Secure Admin Authentication

The current admin uses a **client-side hash stored in localStorage** — this is NOT secure.

### Create `app/api/admin/login/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

const ADMIN_USERNAME = process.env.ADMIN_USERNAME!
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD!  // plain or bcrypt hash
const ADMIN_SECRET   = process.env.ADMIN_SECRET_KEY!

export async function POST(req: NextRequest) {
  const { username, password } = await req.json()

  if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
  }

  // Set secure httpOnly cookie
  const cookieStore = await cookies()
  cookieStore.set('admin_token', ADMIN_SECRET, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 8, // 8 hours
    path: '/',
  })

  return NextResponse.json({ success: true })
}
```

---

## ✅ Step 9 — Verification Checklist

After setup, verify each step works:

- [ ] MongoDB Atlas cluster created
- [ ] Database user `paisawin-admin` created with read/write access
- [ ] IP `0.0.0.0/0` whitelisted (or your Vercel IPs)
- [ ] `MONGODB_URI` added to `.env.local`
- [ ] `npm install mongoose` completed
- [ ] `lib/mongodb.ts` created
- [ ] All 5 models created under `lib/models/`
- [ ] `create-order` route saves orders to DB
- [ ] Webhook route credits wallet on payment success
- [ ] Admin login uses server-side cookie, NOT localStorage
- [ ] Test with `npm run dev` — no MongoDB connection errors

---

## 🛡️ Security Checklist

- [ ] `MONGODB_URI` is **NOT** prefixed with `NEXT_PUBLIC_`
- [ ] `ADMIN_SECRET_KEY` is **NOT** prefixed with `NEXT_PUBLIC_`
- [ ] Admin route protected by `middleware.ts` (check cookie)
- [ ] Wallet mutations only from authenticated server-side routes
- [ ] Payment webhook validates IP + signature before crediting
- [ ] No sensitive data in `localStorage` (use server state)

---

## 🚀 Step 10 — Deploy to Vercel

Add these environment variables in **Vercel Dashboard → Settings → Environment Variables**:

```
MONGODB_URI          = mongodb+srv://...
MONGODB_DB_NAME      = paisawin
ADMIN_SECRET_KEY     = your-secret-min-32-chars
ADMIN_USERNAME       = admin
ADMIN_PASSWORD       = your-admin-password
LGPAY_APP_ID         = YD4923
LGPAY_KEY            = XOXTJSBvhKueGf99GUd99z9yS
LGPAY_BASE_URL       = https://www.lg-pay.com
LGPAY_TRADE_TYPE     = INRUPI
LGPAY_PAYOUT_CURRENCY= INR
NEXT_PUBLIC_APP_URL  = https://your-domain.vercel.app
```

---

## 📞 Quick Reference

| What | Where |
|------|-------|
| MongoDB Atlas | https://cloud.mongodb.com |
| Connection String | Atlas → Connect → Drivers → Node.js |
| Mongoose Docs | https://mongoosejs.com/docs |
| Connection file | `lib/mongodb.ts` |
| Models folder | `lib/models/` |
| Test connection | Check server logs on `npm run dev` |

---

*Generated for PaisaWin — Next.js 16 + TypeScript + MongoDB + Supabase Auth*
