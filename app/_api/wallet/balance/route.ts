import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Wallet } from '@/lib/models/Wallet'
import { verifySession } from '@/lib/auth'
import { cookies } from 'next/headers'

/** GET /api/wallet/balance — fetch wallet for the authenticated user */
export async function GET(req: NextRequest) {
  try {
    // ── Auth: read token from cookie ─────────────────────────
    const cookieStore = await cookies();
    const token = cookieStore.get('session_token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = await verifySession(token);

    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // ── Fetch wallet from MongoDB ────────────────────────────────────
    await connectDB()
    let wallet = await Wallet.findOne({ userId: payload.userId })

    // Auto-create wallet on first access
    if (!wallet) {
      wallet = await Wallet.create({
        userId: payload.userId,
        mobile: payload.mobile || '',
        balance: 0,
        totalDeposited: 0,
        totalWithdrawn: 0,
        hasDeposited: false,
        transactions: [],
      })
    }

    return NextResponse.json({
      balance: wallet.balance,
      totalProfit: wallet.totalProfit,
      totalDeposited: wallet.totalDeposited,
      totalWithdrawn: wallet.totalWithdrawn,
      hasDeposited: wallet.hasDeposited,
      // Return last 50 transactions only (newest first)
      transactions: [...wallet.transactions]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 50),
    })
  } catch (err: any) {
    console.error('[Wallet/Balance] ❌', err.message)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
