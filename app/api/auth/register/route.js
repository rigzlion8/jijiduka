import connectDB from '@/lib/utils/db';
import bcrypt from 'bcryptjs';
import User from '@/lib/models/User';
import { generateToken, setTokenCookie } from '@/lib/utils/auth';
import { NextResponse } from 'next/server';

export async function POST(request) {
  await connectDB();
  
  try {
    const body = await request.json();
    
    const data = { 
      firstName: body.firstName?.trim(),
      lastName: body.lastName?.trim(),
      email: body.email?.trim(),
      password: await bcrypt.hash(body.password, 12),
      phone: body.phone?.trim(),
      role: 'user',
    };

    // Check if user exists
    const userExists = await User.findOne({ email: data.email });
    if (userExists) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 400 }
      );
    }

    // Create user
    const user = await User.create(data);

    // Generate token
    const token = await generateToken({ userId: user._id.toString(), email: user.email, role: user.role });

    const response = NextResponse.json({
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      role: user.role
    }, { status: 201 });

    // Set the token as an HTTP-only cookie
    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      sameSite: 'lax',
      path: '/'
    });

    return response;

  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: error.message || 'Registration failed' },
      { status: 500 }
    );
  }
}