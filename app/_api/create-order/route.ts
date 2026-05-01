import { NextRequest, NextResponse } from 'next/server'
import { LGPayService } from '@/lib/lgpay'
import { connectDB } from '@/lib/mongodb'
import { Order } from '@/lib/models/Order'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { amount, customerName, userId, mobile } = body

    // ── Validate amount ────────────────────────────────────────────
    if (!amount || amount <= 0) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 })
    }
    if (amount < 100 || amount > 50000) {
      return NextResponse.json(
        { error: 'Deposit amount must be between ₹100 and ₹50,000' },
        { status: 400 }
      )
    }

    // ── Build order ID ────────────────────────────────────────────
    const orderSn = `ORD_${Date.now()}_${Math.random().toString(36).substring(2, 7).toUpperCase()}`

    // ── Get client IP (required by LG Pay) ────────────────────────
    const clientIp =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      req.ip ||
      '127.0.0.1'

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    const returnUrl = `${appUrl}/payment/success?order_sn=${orderSn}&amount=${amount}`

    console.log('[Create Order] ━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('[Create Order] Amount:', amount, 'INR')
    console.log('[Create Order] Order SN:', orderSn)
    console.log('[Create Order] Client IP:', clientIp)

    // ── Persist order to MongoDB BEFORE calling LG Pay ────────────
    await connectDB()
    await Order.create({
      orderId: orderSn,
      userId: userId || undefined,
      mobile: mobile || undefined,
      amount,
      currency: 'INR',
      status: 'created',
      clientIp,
      returnUrl,
    })

    // ── Call LG Pay API ───────────────────────────────────────────
    const lgPayResponse = await LGPayService.createPaymentSession(
      orderSn,
      amount,
      clientIp,
      returnUrl
    )

    console.log('[Create Order] ✅ Success — pay_url received')

    // ── Update order status to pending with pay URL ───────────────
    await Order.findOneAndUpdate(
      { orderId: orderSn },
      { payUrl: lgPayResponse.data.pay_url, status: 'pending' }
    )

    return NextResponse.json({
      paymentUrl: lgPayResponse.data.pay_url,
      orderId: orderSn,
      amount,
    })
  } catch (error: any) {
    console.error('[Create Order] ❌ Error:', error.message)
    return NextResponse.json(
      { error: error.message || 'Payment initiation failed' },
      { status: 500 }
    )
  }
}
