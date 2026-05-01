import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Withdrawal } from '@/lib/models/Withdrawal'

export async function GET() {
  try {
    await connectDB()
    const withdrawals = await Withdrawal.find().sort({ createdAt: -1 }).limit(200).lean()
    return NextResponse.json({ withdrawals })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
