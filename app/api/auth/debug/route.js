import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/utils/auth';

export async function GET(request) {
  try {
    const token = request.cookies.get('token')?.value;
    const allCookies = request.cookies.getAll();
    
    console.log('Debug endpoint called');
    console.log('All cookies:', allCookies.map(c => ({ name: c.name, value: c.value ? 'present' : 'missing' })));
    console.log('Token cookie exists:', !!token);
    console.log('JWT_SECRET exists:', !!process.env.JWT_SECRET);
    
    if (token) {
      const decoded = await verifyToken(token);
      console.log('Token decoded:', decoded);
      
      return NextResponse.json({
        tokenExists: true,
        tokenValid: !!decoded,
        decoded,
        jwtSecretExists: !!process.env.JWT_SECRET,
        allCookies: allCookies.map(c => ({ name: c.name, value: c.value ? 'present' : 'missing' }))
      });
    } else {
      return NextResponse.json({
        tokenExists: false,
        tokenValid: false,
        decoded: null,
        jwtSecretExists: !!process.env.JWT_SECRET,
        allCookies: allCookies.map(c => ({ name: c.name, value: c.value ? 'present' : 'missing' }))
      });
    }
  } catch (error) {
    console.error('Debug endpoint error:', error);
    return NextResponse.json({
      error: error.message,
      tokenExists: false,
      tokenValid: false
    });
  }
} 