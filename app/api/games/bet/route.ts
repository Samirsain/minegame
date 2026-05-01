import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySession } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { Wallet } from '@/lib/models/Wallet';
import { User } from '@/lib/models/User';
import mongoose from 'mongoose';

// ─── Platform Stats Model ────────────────────────────────────────────────────
const PlatformStatsSchema = new mongoose.Schema({
  totalBets: { type: Number, default: 0 },
  totalWins: { type: Number, default: 0 },
  totalLosses: { type: Number, default: 0 },
  totalBetAmount: { type: Number, default: 0 },
  totalPaidOut: { type: Number, default: 0 },
  platformProfit: { type: Number, default: 0 }, // money platform keeps
}, { timestamps: true });

const PlatformStats = mongoose.models.PlatformStats ||
  mongoose.model('PlatformStats', PlatformStatsSchema);

// ─── House Edge Algorithm ────────────────────────────────────────────────────
/**
 * Platform-controlled outcome resolver.
 *
 * Base win rate: 30% | Base loss rate: 70%
 * This gives the platform a strong house edge.
 *
 * Dynamic adjustments:
 * - If platform profit rate falls below target, tighten further (25%)
 * - If platform is over-profiting, ease slightly (35%) to avoid suspicion
 * - If user wins 3+ in a row, force probability down hard (15%)
 * - Compassion boost is intentionally removed / capped low (max 33%)
 */
function resolveOutcome(
  userWinStreak: number,
  userLossStreak: number,
  platformProfitRate: number, // current profit / total bets
): boolean {
  // Base probability: 30% win rate
  let winProbability = 0.30;

  // Platform profit rate adjustment
  if (platformProfitRate < 0.40) {
    // Platform not profitable enough → tighten to 25%
    winProbability = 0.25;
  } else if (platformProfitRate > 0.80) {
    // Platform over-profiting → ease slightly to 35%
    winProbability = 0.35;
  }

  // Streak guard: user winning 3+ in a row → punish hard
  if (userWinStreak >= 3) {
    winProbability = Math.min(winProbability, 0.15);
  }

  // Minimal compassion: even on long loss streak, cap boost at 33%
  if (userLossStreak >= 6) {
    winProbability = Math.min(Math.max(winProbability, 0.33), 0.33);
  }

  // Generate outcome
  const roll = Math.random();
  return roll < winProbability;
}

// ─── POST /api/games/bet ─────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    // 1. Auth check
    const cookieStore = await cookies();
    const token = cookieStore.get('session_token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const payload = await verifySession(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
    }

    // 2. Parse request
    const { betAmount, game, multiplier = 2 } = await req.json();

    if (!betAmount || betAmount <= 0) {
      return NextResponse.json({ error: 'Invalid bet amount' }, { status: 400 });
    }
    if (!game) {
      return NextResponse.json({ error: 'Game is required' }, { status: 400 });
    }

    await connectDB();

    // 3. Check wallet balance
    const wallet = await Wallet.findOne({ userId: payload.userId });
    if (!wallet || wallet.balance < betAmount) {
      return NextResponse.json({ error: 'Insufficient balance' }, { status: 400 });
    }

    // 4. Get platform stats for house edge calculation
    let stats = await PlatformStats.findOne({});
    if (!stats) {
      stats = await PlatformStats.create({});
    }
    const platformProfitRate = stats.totalBetAmount > 0
      ? stats.platformProfit / stats.totalBetAmount
      : 0.05;

    // 5. Calculate user streaks from recent transactions
    const recentTxns = wallet.transactions
      .slice(-10)
      .filter((t: any) => t.type === 'bet' || t.type === 'win');

    let winStreak = 0, lossStreak = 0;
    for (let i = recentTxns.length - 1; i >= 0; i--) {
      if (recentTxns[i].type === 'win') {
        if (lossStreak > 0) break;
        winStreak++;
      } else if (recentTxns[i].type === 'bet') {
        if (winStreak > 0) break;
        lossStreak++;
      }
    }

    // 6. Resolve outcome via custom phase algorithm
    let currentPhase = wallet.gamePhase || 'winning';
    if (currentPhase === 'winning' && wallet.balance >= 1500) {
      currentPhase = 'losing';
    } else if (currentPhase === 'losing' && wallet.balance <= 100) {
      currentPhase = 'winning';
    }

    const userWon = currentPhase === 'winning' ? (Math.random() < 0.90) : false;
    const winAmount = userWon ? Math.floor(betAmount * multiplier) : 0;
    const platformGain = userWon ? 0 : betAmount;

    // 7. Update wallet atomically
    const betTransaction = {
      type: 'bet' as const,
      amount: betAmount,
      status: 'completed' as const,
      game,
      note: `Bet on ${game}`,
      createdAt: new Date(),
    };

    if (userWon) {
      // Deduct bet, then add winnings
      await Wallet.findOneAndUpdate(
        { userId: payload.userId, balance: { $gte: betAmount } },
        {
          $set: { gamePhase: currentPhase },
          $inc: {
            balance: winAmount - betAmount, // net change
            totalProfit: winAmount - betAmount,
          },
          $push: {
            transactions: {
              $each: [
                betTransaction,
                {
                  type: 'win',
                  amount: winAmount,
                  status: 'completed',
                  game,
                  note: `Won ${multiplier}x on ${game}`,
                  createdAt: new Date(),
                },
              ],
            },
          },
        }
      );
    } else {
      // Deduct bet amount only
      await Wallet.findOneAndUpdate(
        { userId: payload.userId, balance: { $gte: betAmount } },
        {
          $set: { gamePhase: currentPhase },
          $inc: { balance: -betAmount },
          $push: { transactions: betTransaction },
        }
      );
    }

    // 8. Update platform stats
    await PlatformStats.findOneAndUpdate(
      {},
      {
        $inc: {
          totalBets: 1,
          totalWins: userWon ? 1 : 0,
          totalLosses: userWon ? 0 : 1,
          totalBetAmount: betAmount,
          totalPaidOut: winAmount,
          platformProfit: platformGain - (userWon ? winAmount - betAmount : 0),
        },
      },
      { upsert: true }
    );

    // 9. Update user game stats
    await User.findByIdAndUpdate(payload.userId, {
      $inc: {
        totalGames: 1,
        totalWins: userWon ? 1 : 0,
      },
    });

    return NextResponse.json({
      success: true,
      won: userWon,
      betAmount,
      winAmount,
      multiplier: userWon ? multiplier : 0,
      newBalance: (wallet.balance + (userWon ? winAmount - betAmount : -betAmount)),
    });

  } catch (error: any) {
    console.error('[Bet API] Error:', error.message);
    return NextResponse.json({ error: 'Bet failed: ' + error.message }, { status: 500 });
  }
}
