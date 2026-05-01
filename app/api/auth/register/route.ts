import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { User } from '@/lib/models/User';
import { Wallet } from '@/lib/models/Wallet';
import { hashPassword, createSession } from '@/lib/auth';
import { cookies } from 'next/headers';

function generateReferralCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

export async function POST(req: NextRequest) {
  try {
    const { name, phone, password, referralCode } = await req.json();

    if (!name || !phone || !password) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const cleanPhone = phone.replace(/\D/g, '');

    await connectDB();

    // Check if user already exists
    const existingUser = await User.findOne({ mobile: cleanPhone });
    if (existingUser) {
      return NextResponse.json({ error: 'User with this phone number already exists' }, { status: 400 });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Determine referral code logic (optional)
    let referredBy = null;
    if (referralCode) {
      const normalizedCode = referralCode.toUpperCase().trim()
      const referrer = await User.findOne({ referralCode: normalizedCode })
      if (referrer) {
        referredBy = normalizedCode // store the referrer's code
      }
      // If invalid referCode — silently ignore, don't block registration
    }

    // Create user
    const newUser = await User.create({
      mobile: cleanPhone,
      name: name.trim(),
      password: hashedPassword,
      referralCode: generateReferralCode(),
      referredBy,
    });

    // Create wallet with bonus
    await Wallet.create({
      userId: newUser._id.toString(),
      mobile: cleanPhone,
      balance: 225, // Registration bonus
      bonusBalance: 225, // Track bonus separately
      transactions: [
        {
          type: 'registration_bonus',
          amount: 225,
          status: 'completed',
          note: 'Welcome Bonus',
          createdAt: new Date(),
        }
      ]
    });

    // Create session token
    const token = await createSession(newUser._id.toString(), cleanPhone);

    // Set cookie
    const cookieStore = await cookies();
    cookieStore.set('session_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/',
    });

    return NextResponse.json({ success: true, user: { id: newUser._id.toString(), name: newUser.name, mobile: newUser.mobile } });
  } catch (error: any) {
    console.error('[Register API] Error:', error.message);
    return NextResponse.json({ error: error.message.includes('MongoDB') ? 'Database connection error. Please check MongoDB IP Whitelist.' : 'Registration failed. Please try again.' }, { status: 500 });
  }
}
