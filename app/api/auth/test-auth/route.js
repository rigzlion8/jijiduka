import { NextResponse } from 'next/server';
import { getUserIdFromRequest } from '@/lib/utils/auth';
import connectDB from '@/lib/utils/db';
import User from '@/lib/models/User';

export async function GET(req) {
  try {
    console.log('Test auth endpoint called');
    
    // Test database connection
    await connectDB();
    console.log('Database connection successful');
    
    // Test token extraction
    const userId = await getUserIdFromRequest(req);
    console.log('User ID extracted:', userId);
    
    if (!userId) {
      return NextResponse.json({
        authenticated: false,
        message: 'No user ID found',
        cookies: req.cookies.getAll().map(c => ({ name: c.name, value: c.value ? 'present' : 'missing' }))
      });
    }
    
    // Test user lookup
    const user = await User.findById(userId).select('-password');
    console.log('User lookup result:', user ? 'found' : 'not found');
    
    if (!user) {
      return NextResponse.json({
        authenticated: false,
        message: 'User not found in database',
        userId: userId
      });
    }
    
    return NextResponse.json({
      authenticated: true,
      user: {
        id: user._id,
        email: user.email,
        role: user.role
      },
      message: 'Authentication successful'
    });
    
  } catch (error) {
    console.error('Test auth error:', error);
    return NextResponse.json({
      authenticated: false,
      error: error.message
    }, { status: 500 });
  }
} 