import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { GameSession } from '@/lib/models/GameSession'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('userId')
    const game = searchParams.get('game')

    await connectDB()

    const filter: any = {}
    if (userId) filter.userId = userId
    if (game) filter.game = game

    const bets = await GameSession.find(filter).sort({ createdAt: -1 }).limit(200).lean()

    return NextResponse.json({ bets })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
