import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Withdrawal } from '@/lib/models/Withdrawal'
import { Wallet } from '@/lib/models/Wallet'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { action, utrNumber, adminNote } = await req.json()

    await connectDB()

    const withdrawal = await Withdrawal.findById(id)
    if (!withdrawal) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    if (withdrawal.status !== 'pending') {
      return NextResponse.json({ error: 'Already processed' }, { status: 400 })
    }

    if (action === 'approve') {
      withdrawal.status = 'completed'
      withdrawal.utrNumber = utrNumber
      withdrawal.processedAt = new Date()
      withdrawal.adminNote = adminNote
      await withdrawal.save()

      await Wallet.findOneAndUpdate(
        { userId: withdrawal.userId },
        {
          $inc: { totalWithdrawn: withdrawal.amount },
          $push: {
            transactions: {
              type: 'withdraw',
              amount: withdrawal.amount,
              status: 'completed',
              utrNumber,
              note: 'Withdrawal approved by admin',
              createdAt: new Date(),
            },
          },
        }
      )
    } else if (action === 'reject') {
      withdrawal.status = 'rejected'
      withdrawal.adminNote = adminNote
      withdrawal.processedAt = new Date()
      await withdrawal.save()

      // Refund balance back to user
      await Wallet.findOneAndUpdate(
        { userId: withdrawal.userId },
        {
          $inc: { balance: withdrawal.amount },
          $push: {
            transactions: {
              type: 'refund',
              amount: withdrawal.amount,
              status: 'completed',
              note: 'Withdrawal rejected — amount refunded',
              createdAt: new Date(),
            },
          },
        }
      )
    }

    return NextResponse.json({ success: true, withdrawal })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
