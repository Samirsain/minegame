import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Order } from '@/lib/models/Order'
import { Wallet } from '@/lib/models/Wallet'
import { User } from '@/lib/models/User'

/**
 * GET /api/admin/deposits
 * Returns all orders (LGPay) + manual wallet deposits merged
 */
export async function GET() {
  try {
    await connectDB()

    // All formal orders from LGPay
    const orders = await Order.find().sort({ createdAt: -1 }).limit(500).lean()

    // Also pull manual deposits from wallet transactions (orderId starts with MAN_)
    const wallets = await Wallet.find(
      { 'transactions.orderId': /^MAN_/ },
      { userId: 1, mobile: 1, transactions: 1 }
    ).lean()

    const existingOrderIds = new Set(orders.map(o => o.orderId))
    const manualDeposits: any[] = []

    for (const wallet of wallets) {
      for (const tx of (wallet.transactions || [])) {
        if (
          tx.type === 'deposit' &&
          tx.orderId &&
          String(tx.orderId).startsWith('MAN_') &&
          !existingOrderIds.has(tx.orderId)
        ) {
          manualDeposits.push({
            _id: tx._id,
            orderId: tx.orderId,
            mobile: wallet.mobile,
            amount: tx.amount,
            status: 'completed',
            lgTradeNo: tx.utrNumber || null,
            createdAt: tx.createdAt,
            source: 'manual',
          })
        }
      }
    }

    const allDeposits = [
      ...orders.map(o => ({ ...o, source: 'lgpay' })),
      ...manualDeposits,
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    return NextResponse.json({ orders: allDeposits })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

/**
 * POST /api/admin/deposits
 * Manually credit a deposit to a user's wallet
 * Body: { mobile, amount, utrNumber?, note? }
 */
export async function POST(req: NextRequest) {
  try {
    const { mobile, amount, utrNumber, note } = await req.json()

    if (!mobile || !amount || amount <= 0) {
      return NextResponse.json({ error: 'Mobile and amount are required' }, { status: 400 })
    }

    await connectDB()

    // Find user by mobile (strip non-digits)
    const cleanMobile = String(mobile).replace(/\D/g, '')
    const user = await User.findOne({ mobile: cleanMobile })
    if (!user) {
      return NextResponse.json({ error: `No user found with mobile: ${cleanMobile}` }, { status: 404 })
    }

    const userId = (user._id as any).toString()
    const orderId = `MAN_${Date.now()}_${Math.random().toString(36).substring(2, 6).toUpperCase()}`

    // Credit the wallet
    await Wallet.findOneAndUpdate(
      { userId },
      {
        $inc: { balance: amount, totalDeposited: amount },
        $set: { hasDeposited: true },
        $push: {
          transactions: {
            type: 'deposit',
            amount,
            status: 'completed',
            orderId,
            utrNumber: utrNumber || null,
            note: note || `Manual deposit by admin — UTR: ${utrNumber || 'N/A'}`,
            createdAt: new Date(),
          },
        },
      },
      { upsert: true, new: true }
    )

    // Create an Order record so it appears in admin deposits table
    await Order.create({
      orderId,
      userId,
      mobile: user.mobile,
      amount,
      currency: 'INR',
      status: 'completed',
      lgTradeNo: utrNumber || null,
      creditedToWallet: true,
      webhookPayload: { source: 'manual_admin', note: note || '' },
      webhookReceivedAt: new Date(),
    })

    console.log(`[Admin] ✅ Manual deposit ₹${amount} → ${user.mobile} (${userId})`)

    return NextResponse.json({
      success: true,
      orderId,
      message: `₹${amount} credited to ${user.name || cleanMobile}`,
    })
  } catch (err: any) {
    console.error('[Admin Manual Deposit]', err.message)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
