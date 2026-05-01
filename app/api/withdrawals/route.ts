import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Withdrawal } from '@/lib/models/Withdrawal'
import { Wallet } from '@/lib/models/Wallet'
import { verifySession } from '@/lib/auth'
import { cookies } from 'next/headers'
import { LGPayService } from '@/lib/lgpay'

/** POST /api/withdrawals — create a withdrawal request */
export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('session_token')?.value;

    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const payload = await verifySession(token);
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { amount, method, upiId, accountDetails } = await req.json()

    if (!amount || amount < 300 || amount > 50000) {
      return NextResponse.json({ error: 'Withdrawal amount must be between ₹300 and ₹50,000' }, { status: 400 })
    }
    if (!method || !['upi', 'bank'].includes(method)) {
      return NextResponse.json({ error: 'Invalid payment method' }, { status: 400 })
    }
    if (method === 'upi' && !upiId) {
      return NextResponse.json({ error: 'UPI ID required' }, { status: 400 })
    }
    if (method === 'bank' && !accountDetails) {
      return NextResponse.json({ error: 'Bank details required' }, { status: 400 })
    }

    await connectDB()

    // ── Check sufficient withdrawable balance ──────────────────────────────────────
    const wallet = await Wallet.findOne({ userId: payload.userId })
    const withdrawableBalance = (wallet?.balance || 0) - (wallet?.bonusBalance || 0)

    if (!wallet || withdrawableBalance < amount) {
      return NextResponse.json({ error: 'Insufficient withdrawable balance' }, { status: 400 })
    }

    const orderSn = `W_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const moneyInCents = Math.round(amount * 100);

    // ── Deduct balance atomically ─────────────────────────────────────
    const updatedWallet = await Wallet.findOneAndUpdate(
      { userId: payload.userId, balance: { $gte: amount } }, // guard against race
      {
        $inc: { balance: -amount, totalWithdrawn: amount },
        $push: {
          transactions: {
            type: 'withdraw',
            amount,
            status: 'processing',
            paymentMethod: method,
            upiId: method === 'upi' ? upiId : undefined,
            accountDetails: method === 'bank' ? accountDetails : undefined,
            note: `Withdrawal request processing via LGPay: ${orderSn}`,
            createdAt: new Date(),
          },
        },
      },
      { new: true }
    )

    if (!updatedWallet) {
      return NextResponse.json({ error: 'Failed to process balance deduction' }, { status: 400 })
    }

    // ── Create withdrawal record ──────────────────────────────────────
    const withdrawal = await Withdrawal.create({
      userId: payload.userId,
      mobile: payload.mobile || '',
      amount,
      method,
      upiId: method === 'upi' ? upiId : undefined,
      accountDetails: method === 'bank' ? accountDetails : undefined,
      status: 'processing',
      orderId: orderSn,
    })

    // ── Try LGPay Payout ──────────────────────────────────────
    try {
      let lgPayParams: Record<string, any> = {
        order_sn: orderSn,
        money: moneyInCents,
        currency: process.env.LGPAY_PAYOUT_CURRENCY || 'INR',
        name: payload.mobile || 'User',
      };

      if (method === 'upi') {
        lgPayParams.card_number = upiId;
        lgPayParams.addon1 = 'UPI';
      } else if (method === 'bank') {
        // Assume accountDetails is format "AccNo|IFSC|AccName" or similar.
        // For simplicity, if they entered account and ifsc separately before formatting:
        // Here accountDetails might just be a string. Try to parse or just send as card_number
        const parts = accountDetails.split(' ');
        const accountNo = parts[0] || accountDetails;
        const ifsc = parts.length > 1 ? parts[parts.length - 1].replace(/[()]/g, '') : 'UNKNOWN';
        
        lgPayParams.card_number = accountNo;
        lgPayParams.addon1 = ifsc;
      }

      await LGPayService.createPayoutOrder(lgPayParams);

      // Successfully sent to LGPay
      return NextResponse.json({
        success: true,
        withdrawalId: withdrawal._id,
        orderId: orderSn,
        message: 'Withdrawal is being processed.',
      })
    } catch (lgError: any) {
      console.error('[Withdrawals] LGPay Error:', lgError.message);
      
      // Refund user if gateway fails
      await Wallet.findOneAndUpdate(
        { userId: payload.userId },
        {
          $inc: { balance: amount, totalWithdrawn: -amount },
          $push: {
            transactions: {
              type: 'refund',
              amount,
              status: 'completed',
              note: 'Withdrawal failed at gateway, refunded.',
              createdAt: new Date(),
            },
          },
        }
      )

      withdrawal.status = 'rejected';
      withdrawal.adminNote = 'Gateway error: ' + lgError.message;
      await withdrawal.save();

      return NextResponse.json({ error: 'Gateway failed to initiate payout. Amount refunded.' }, { status: 500 })
    }

  } catch (err: any) {
    console.error('[Withdrawals] ❌', err.message)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

/** GET /api/withdrawals — list user's withdrawal history */
export async function GET(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('session_token')?.value;

    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const payload = await verifySession(token);
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    await connectDB()
    const withdrawals = await Withdrawal.find({ userId: payload.userId })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean()

    return NextResponse.json({ withdrawals })
  } catch (err: any) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
