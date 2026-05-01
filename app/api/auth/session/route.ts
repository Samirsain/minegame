import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { User } from '@/lib/models/User';
import { verifySession } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function GET(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('session_token')?.value;

    if (!token) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    const payload = await verifySession(token);
    if (!payload) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    await connectDB();
    const user = await User.findById(payload.userId).select('-password');

    if (!user) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        mobile: user.mobile,
        avatar: user.avatar,
        totalWins: user.totalWins,
        totalGames: user.totalGames,
        winRate: user.winRate,
        referralCode: user.referralCode,
      }
    });
  } catch (error: any) {
    console.error('[Session API] Error:', error.message);
    return NextResponse.json({ authenticated: false }, { status: 500 });
  }
}
