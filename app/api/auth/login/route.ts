import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { User } from '@/lib/models/User';
import { comparePassword, createSession } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(req: NextRequest) {
  try {
    const { phone, password } = await req.json();

    if (!phone || !password) {
      return NextResponse.json({ error: 'Phone and password are required' }, { status: 400 });
    }

    const cleanPhone = phone.replace(/\D/g, '');

    await connectDB();

    // Find user
    const user = await User.findOne({ mobile: cleanPhone });
    if (!user || !user.password) {
      return NextResponse.json({ error: 'Invalid phone number or password' }, { status: 401 });
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      return NextResponse.json({ error: 'Invalid phone number or password' }, { status: 401 });
    }

    // Create session token
    const token = await createSession(user._id.toString(), cleanPhone);

    // Set cookie
    const cookieStore = await cookies();
    cookieStore.set('session_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/',
    });

    return NextResponse.json({ success: true, user: { id: user._id.toString(), name: user.name, mobile: user.mobile } });
  } catch (error: any) {
    console.error('[Login API] Error:', error.message);
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}
