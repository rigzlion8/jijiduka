import { NextResponse } from 'next/server';
import { generateToken, verifyToken } from '@/lib/utils/auth';

export async function GET() {
  try {
    console.log('JWT Test endpoint called');
    console.log('JWT_SECRET exists:', !!process.env.JWT_SECRET);
    console.log('JWT_SECRET length:', process.env.JWT_SECRET?.length);
    
    // Test token generation
    const testPayload = { userId: 'test123', role: 'user', email: 'test@example.com' };
    const token = await generateToken(testPayload);
    console.log('Generated test token:', token ? 'success' : 'failed');
    
    // Test token verification
    const decoded = await verifyToken(token);
    console.log('Verified test token:', decoded);
    
    return NextResponse.json({
      jwtSecretExists: !!process.env.JWT_SECRET,
      jwtSecretLength: process.env.JWT_SECRET?.length,
      tokenGeneration: !!token,
      tokenVerification: !!decoded,
      decodedPayload: decoded
    });
  } catch (error) {
    console.error('JWT Test error:', error);
    return NextResponse.json({
      error: error.message,
      jwtSecretExists: !!process.env.JWT_SECRET
    }, { status: 500 });
  }
} 