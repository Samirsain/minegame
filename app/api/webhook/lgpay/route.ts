import { NextRequest, NextResponse } from 'next/server'
import { LGPayService } from '@/lib/lgpay'
import { connectDB } from '@/lib/mongodb'
import { Order } from '@/lib/models/Order'
import { Wallet } from '@/lib/models/Wallet'
import { adminEvents } from '@/lib/admin-events'

/**
 * LG Pay Webhook Handler
 * Docs: https://www.lg-pay.com/docs/pay-in/callback.html
 *
 * - Content-Type: application/x-www-form-urlencoded
 * - Must return plain text "ok" on success (NOT JSON)
 * - If "ok" is not returned, LG Pay retries 4 more times
 */
export async function POST(req: NextRequest) {
  try {
    // ── 1. IP Validation (production only) ─────────────────────────
    const clientIp =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.ip
    const ALLOWED_IPS = [
      '139.180.137.164',
      '2401:c080:1400:7249:5400:4ff:fed7:b9aa',
    ]

    if (
      process.env.NODE_ENV === 'production' &&
      clientIp &&
      !ALLOWED_IPS.includes(clientIp)
    ) {
      console.warn(`[Webhook] ⚠️ Unauthorized IP: ${clientIp}`)
      return new NextResponse('unauthorized', { status: 403 })
    }

    // ── 2. Parse form data (LG Pay sends x-www-form-urlencoded) ────
    const contentType = req.headers.get('content-type') || ''
    let data: Record<string, any>

    if (contentType.includes('application/x-www-form-urlencoded')) {
      const formData = await req.formData()
      data = Object.fromEntries(formData.entries())
    } else if (contentType.includes('application/json')) {
      data = await req.json()
    } else {
      const text = await req.text()
      data = Object.fromEntries(new URLSearchParams(text).entries())
    }

    console.log('[Webhook] ━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('[Webhook] IP:', clientIp)
    console.log('[Webhook] Received:', JSON.stringify(data))

    // ── 3. Verify Signature ─────────────────────────────────────────
    if (!LGPayService.verifySignature(data)) {
      console.warn('[Webhook] ❌ Invalid signature')
      return new NextResponse('invalid signature', { status: 403 })
    }

    // ── 4. Connect to MongoDB ───────────────────────────────────────
    await connectDB()

    const isPaymentSuccess = data.status === '1' || data.status === 1

    // ── 4.5 Handle Withdrawals (Payouts) ────────────────────────────
    if (data.order_sn && data.order_sn.startsWith('W_')) {
      const { Withdrawal } = await import('@/lib/models/Withdrawal');
      const withdrawal = await Withdrawal.findOneAndUpdate(
        { orderId: data.order_sn },
        {
          $set: {
            status: isPaymentSuccess ? 'completed' : 'rejected',
            utrNumber: data.trade_no || null,
            adminNote: isPaymentSuccess ? 'Payout successful via LGPay' : `Payout failed: ${data.msg || 'Unknown error'}`,
            processedAt: new Date(),
          }
        },
        { new: true }
      )

      if (!withdrawal) {
        console.warn('[Webhook] ⚠️ Withdrawal not found:', data.order_sn)
        return new NextResponse('ok', { status: 200, headers: { 'Content-Type': 'text/plain' } })
      }

      if (!isPaymentSuccess && withdrawal.status === 'rejected') {
        // Refund the wallet if failed
        await Wallet.findOneAndUpdate(
          { userId: withdrawal.userId },
          {
            $inc: { balance: withdrawal.amount, totalWithdrawn: -withdrawal.amount },
            $push: {
              transactions: {
                type: 'refund',
                amount: withdrawal.amount,
                status: 'completed',
                note: `Withdrawal payout failed via LGPay: ${data.msg}`,
                createdAt: new Date(),
              },
            },
          }
        )
      }

      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
      console.log(isPaymentSuccess ? '✅ PAYOUT SUCCESSFUL' : '❌ PAYOUT FAILED')
      console.log(`   Order:    ${data.order_sn}`)
      console.log(`   Amount:   ₹${withdrawal.amount}`)
      console.log(`   UserId:   ${withdrawal.userId}`)
      console.log(`   Trade No: ${data.trade_no || 'N/A'}`)
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')

      // 🔴 Push real-time event to admin SSE clients
      adminEvents.emit('withdrawal', {
        orderId: data.order_sn,
        amount: withdrawal.amount,
        status: isPaymentSuccess ? 'completed' : 'rejected',
        tradeNo: data.trade_no || null,
      })

      return new NextResponse('ok', { status: 200, headers: { 'Content-Type': 'text/plain' } })
    }

    // ── 5. Update Order record (Deposits) ───────────────────────────
    const order = await Order.findOneAndUpdate(
      { orderId: data.order_sn },
      {
        $set: {
          status: isPaymentSuccess ? 'completed' : 'failed',
          lgTradeNo: data.trade_no || null,
          lgStatus: String(data.status),
          webhookPayload: data,
          webhookReceivedAt: new Date(),
        },
      },
      { new: true }
    )

    if (!order) {
      // Order not found — could be a replay or unknown order
      console.warn('[Webhook] ⚠️ Order not found:', data.order_sn)
      // Still return "ok" so LG Pay stops retrying
      return new NextResponse('ok', {
        status: 200,
        headers: { 'Content-Type': 'text/plain' },
      })
    }

    // ── 6. Credit wallet (only once, only on success) ───────────────
    if (isPaymentSuccess && !order.creditedToWallet && order.userId) {
      const creditAmount = order.amount

      // Credit main balance
      const updatedWallet = await Wallet.findOneAndUpdate(
        { userId: order.userId },
        {
          $inc: {
            balance: creditAmount,
            totalDeposited: creditAmount,
          },
          $set: { hasDeposited: true },
          $push: {
            transactions: {
              type: 'deposit',
              amount: creditAmount,
              status: 'completed',
              orderId: order.orderId,
              note: `LGPay trade: ${data.trade_no || 'N/A'}`,
              createdAt: new Date(),
            },
          },
        },
        { upsert: true, new: true }
      )

      // ── First Deposit Bonuses ────────────────────────────────────
      // Check if this is their first ever deposit (totalDeposited == creditAmount)
      const isFirstDeposit = updatedWallet &&
        updatedWallet.totalDeposited === creditAmount

      if (isFirstDeposit) {
        const { User } = await import('@/lib/models/User')
        const { REFERRAL_BONUS, WELCOME_BONUS } = await import('@/lib/constants')

        const payerUser = await User.findById(order.userId)

        // Welcome bonus to new depositing user
        await Wallet.findOneAndUpdate(
          { userId: order.userId },
          {
            $inc: { bonusBalance: WELCOME_BONUS },
            $push: {
              transactions: {
                type: 'referral_bonus',
                amount: WELCOME_BONUS,
                status: 'completed',
                note: 'Welcome bonus on first deposit',
                createdAt: new Date(),
              },
            },
          }
        )
        console.log(`[Webhook] 🎁 Welcome bonus ₹${WELCOME_BONUS} credited to ${order.userId}`)

        // Referral bonus to referrer
        if (payerUser?.referredBy) {
          // Find referrer's wallet by their userId (referredBy stores referralCode)
          const referrer = await User.findOne({ referralCode: payerUser.referredBy })
          if (referrer) {
            await Wallet.findOneAndUpdate(
              { userId: referrer._id.toString() },
              {
                $inc: { bonusBalance: REFERRAL_BONUS },
                $push: {
                  transactions: {
                    type: 'referral_bonus',
                    amount: REFERRAL_BONUS,
                    status: 'completed',
                    note: `Referral bonus — ${payerUser.mobile} made first deposit`,
                    createdAt: new Date(),
                  },
                },
              }
            )
            await User.findByIdAndUpdate(referrer._id, {
              $inc: {
                referralCount: 1,
                totalReferralEarned: REFERRAL_BONUS,
              },
            })
            console.log(`[Webhook] 💸 Referral bonus ₹${REFERRAL_BONUS} credited to referrer ${referrer._id}`)
          }
        }
      }

      // Mark order as credited (idempotency guard)
      await Order.findOneAndUpdate(
        { orderId: data.order_sn },
        { creditedToWallet: true }
      )

      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
      console.log('✅ PAYMENT CONFIRMED & WALLET CREDITED')
      console.log(`   Order:    ${data.order_sn}`)
      console.log(`   Amount:   ₹${creditAmount}`)
      console.log(`   UserId:   ${order.userId}`)
      console.log(`   Trade No: ${data.trade_no || 'N/A'}`)
      console.log(`   1st Dep:  ${isFirstDeposit}`)
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')

      // 🔴 Push real-time event to admin SSE clients
      adminEvents.emit('deposit', {
        orderId: order.orderId,
        amount: creditAmount,
        userId: order.userId,
        mobile: order.mobile || null,
        tradeNo: data.trade_no || null,
        status: 'completed',
        source: 'lgpay',
      })
    } else if (isPaymentSuccess && order.creditedToWallet) {
      console.log('[Webhook] ℹ️ Duplicate webhook — already credited:', data.order_sn)
    } else if (!isPaymentSuccess) {
      console.log('[Webhook] ❌ Payment FAILED for order:', data.order_sn, '| Status:', data.status)
    } else if (isPaymentSuccess && !order.userId) {
      console.warn('[Webhook] ⚠️ Payment success but no userId on order:', data.order_sn)
      console.warn('[Webhook]    Manual credit required for order amount ₹' + order.amount)
    }

    // ── 7. Return plain text "ok" as required by LG Pay ────────────
    return new NextResponse('ok', {
      status: 200,
      headers: { 'Content-Type': 'text/plain' },
    })
  } catch (error: any) {
    console.error('[Webhook] ❌ Error:', error.message)
    // Return 500 so LG Pay retries (we don't return "ok" on error)
    return new NextResponse('error', { status: 500 })
  }
}
