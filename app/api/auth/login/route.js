import connectDB from '@/lib/utils/db';
import User from '@/lib/models/User';
import { generateToken, setTokenCookie } from '@/lib/utils/auth';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';

export async function POST(request) {
  try {
    console.log('Login request received');
    await connectDB();

    const { email, password } = await request.json();
    
    if (!email?.trim() || !password?.trim()) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    console.log(`Login attempt for: ${email}`);
    const user = await User.findOne({ email }).select('+password +role');
    
    // Critical debug logs
    console.log('Raw input password:', `"${password}"`);
    console.log('Stored hash:', user?.password?.substring(0, 30) + '...');
    
    if (!user) {
      // Perform dummy comparison for timing safety
      await bcrypt.compare(password, '$2b$10$dummyhashdummyhashdummy');
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Debug: Compare with freshly generated hash
    //const testHash = await bcrypt.hash('admin123', 12);
    //console.log('Fresh hash for "admin123":', testHash);
    console.log('Stored hash:', user.password);
    //console.log('Comparison with fresh hash:', await bcrypt.compare('admin123', testHash));
    console.log('Comparison with stored hash:', await bcrypt.compare('admin123', user.password));
    
    // Actual password comparison
    const isMatch = await bcrypt.compare(password, user.password);
    
    
    if (!isMatch) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    //if (user.role) {
    //  return NextResponse.json(
    //    { error: 'Admin access required' },
    //    { status: 403 }
    //  );
    //}

    const token = await generateToken({ 
      userId: user._id.toString(),
      role: user.role,
      email: user.email
    });

    const response = NextResponse.json({
      _id: user._id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName
    });

    // Set the token as an HTTP-only cookie with more permissive settings
    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      sameSite: 'lax', // More permissive for cross-domain requests
      path: '/'
    });

    console.log('Login successful');
    return response;

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Authentication failed' },
      { status: 500 }
    );
  }
}