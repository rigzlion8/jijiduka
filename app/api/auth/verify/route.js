import { getUserIdFromRequest } from '@/lib/utils/auth';
import connectDB from '@/lib/utils/db';
import User from '@/lib/models/User';
import { NextResponse } from 'next/server';

export async function GET(req) {
  try {
    console.log('Auth verify endpoint called');
    
    // Add timeout for database connection
    const dbPromise = connectDB();
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Database connection timeout')), 10000)
    );
    
    await Promise.race([dbPromise, timeoutPromise]);
    console.log('Database connected successfully');
    
    const userId = await getUserIdFromRequest(req);
    console.log('User ID from request:', userId);
    
    if (!userId) {
      console.log('No user ID found, returning null user');
      return NextResponse.json({ user: null });
    }

    // Add timeout for user lookup
    const userPromise = User.findById(userId).select('-password');
    const userTimeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('User lookup timeout')), 5000)
    );
    
    const user = await Promise.race([userPromise, userTimeoutPromise]);
    console.log('User found in database:', user ? 'yes' : 'no');
    
    if (!user) {
      console.log('User not found in database, returning null user');
      return NextResponse.json({ user: null });
    }

    console.log('Returning user data for:', user.email);
    return NextResponse.json({ user });
  } catch (error) {
    console.error('Auth verify error:', error);
    return NextResponse.json({ user: null });
  }
}