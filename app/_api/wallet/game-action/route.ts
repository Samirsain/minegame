import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySession } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { Wallet } from '@/lib/models/Wallet';

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('session_token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const payload = await verifySession(token);
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { action, amount, game, profit } = body;

    if (!amount || amount <= 0) return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });

    await connectDB();

    if (action === 'bet') {
      const wallet = await Wallet.findOne({ userId: payload.userId });
      if (!wallet || wallet.balance < amount) {
        return NextResponse.json({ error: 'Insufficient balance' }, { status: 400 });
      }

      await Wallet.findOneAndUpdate(
        { userId: payload.userId },
        {
          $inc: { balance: -amount },
          $push: {
            transactions: {
              type: 'bet',
              amount,
              status: 'completed',
              game: game || 'Game',
              note: `Bet placed on ${game || 'Game'}`,
              createdAt: new Date(),
            }
          }
        }
      );
    } else if (action === 'win') {
      await Wallet.findOneAndUpdate(
        { userId: payload.userId },
        {
          $inc: { 
            balance: amount,
            totalProfit: profit || 0 
          },
          $push: {
            transactions: {
              type: 'win',
              amount,
              profit: profit || 0,
              status: 'completed',
              game: game || 'Game',
              note: `Won on ${game || 'Game'}`,
              createdAt: new Date(),
            }
          }
        }
      );
    }

    const updatedWallet = await Wallet.findOne({ userId: payload.userId });

    return NextResponse.json({ 
      success: true, 
      balance: updatedWallet.balance 
    });

  } catch (error: any) {
    console.error('[Game Action API] Error:', error.message);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
