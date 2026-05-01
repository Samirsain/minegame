import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Wallet } from '@/lib/models/Wallet'
import { Withdrawal } from '@/lib/models/Withdrawal'
import { User } from '@/lib/models/User'
import { GameSession } from '@/lib/models/GameSession'

export async function GET() {
  try {
    await connectDB()

    const [totalUsers, wallets, pendingWithdrawals, totalBets] = await Promise.all([
      User.countDocuments(),
      Wallet.aggregate([
        {
          $group: {
            _id: null,
            totalDeposited: { $sum: '$totalDeposited' },
            totalWithdrawn: { $sum: '$totalWithdrawn' },
            totalBalance: { $sum: '$balance' },
          },
        },
      ]),
      Withdrawal.countDocuments({ status: 'pending' }),
      GameSession.countDocuments(),
    ])

    const agg = wallets[0] || { totalDeposited: 0, totalWithdrawn: 0, totalBalance: 0 }

    return NextResponse.json({
      totalUsers,
      totalDeposited: agg.totalDeposited,
      totalWithdrawn: agg.totalWithdrawn,
      totalBalance: agg.totalBalance,
      pendingWithdrawals,
      totalBets,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
