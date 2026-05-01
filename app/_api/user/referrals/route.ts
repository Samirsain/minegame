import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { verifySession } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import { User } from '@/lib/models/User'
import { Wallet } from '@/lib/models/Wallet'
import { REFERRAL_BONUS } from '@/lib/constants'

export async function GET(req: NextRequest) {
  try {
    // Auth
    const cookieStore = await cookies()
    const token = cookieStore.get('session_token')?.value
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const payload = await verifySession(token)
    if (!payload) return NextResponse.json({ error: 'Invalid session' }, { status: 401 })

    await connectDB()

    // Get current user
    const currentUser = await User.findById(payload.userId)
      .select('referralCode referralCount totalReferralEarned')
      .lean()

    if (!currentUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    // Find all users referred by this user (referredBy = their referralCode)
    const referred = await User.find({ referredBy: currentUser.referralCode })
      .select('mobile name createdAt')
      .sort({ createdAt: -1 })
      .lean()

    // Check which ones have deposited
    const referredIds = referred.map(u => (u._id as any).toString())
    const wallets = await Wallet.find({
      userId: { $in: referredIds },
      hasDeposited: true,
    }).select('userId').lean()

    const depositedSet = new Set(wallets.map(w => w.userId))

    const referralList = referred.map(u => ({
      mobile: String(u.mobile).replace(/(\d{2})\d{6}(\d{2})/, '$1******$2'), // mask middle digits
      joinedAt: u.createdAt,
      hasDeposited: depositedSet.has((u._id as any).toString()),
      bonusEarned: depositedSet.has((u._id as any).toString()) ? REFERRAL_BONUS : 0,
    }))

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.WinPay.online'

    return NextResponse.json({
      referralCode:      currentUser.referralCode,
      referralLink:      `${appUrl}/register?ref=${currentUser.referralCode}`,
      totalReferred:     referralList.length,
      totalConverted:    referralList.filter(r => r.hasDeposited).length,
      totalBonusEarned:  currentUser.totalReferralEarned || 0,
      referrals:         referralList,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
