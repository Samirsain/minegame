import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { User } from '@/lib/models/User'
import { Wallet } from '@/lib/models/Wallet'

export async function GET() {
  try {
    await connectDB()

    const users = await User.find().sort({ createdAt: -1 }).lean()
    const wallets = await Wallet.find().lean()

    const walletMap = new Map(wallets.map((w) => [w.userId, w]))

    const result = users.map((u) => {
      const wallet = walletMap.get((u._id as any).toString()) || {}
      return {
        id: u._id,
        mobile: u.mobile,
        name: u.name,
        isActive: u.isActive,
        totalGames: u.totalGames,
        totalWins: u.totalWins,
        referralCode: u.referralCode,
        createdAt: u.createdAt,
        balance: (wallet as any).balance || 0,
        bonusBalance: (wallet as any).bonusBalance || 0,
        totalDeposited: (wallet as any).totalDeposited || 0,
        totalWithdrawn: (wallet as any).totalWithdrawn || 0,
        hasDeposited: (wallet as any).hasDeposited || false,
      }
    })

    return NextResponse.json({ users: result })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
