import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const envVars = {
      JWT_SECRET: process.env.JWT_SECRET ? 'SET' : 'MISSING',
      NODE_ENV: process.env.NODE_ENV,
      VERCEL_ENV: process.env.VERCEL_ENV,
      VERCEL_URL: process.env.VERCEL_URL
    };
    
    console.log('Environment check:', envVars);
    
    return NextResponse.json({
      environment: envVars,
      message: 'Environment variables check'
    });
  } catch (error) {
    console.error('Environment check error:', error);
    return NextResponse.json({
      error: error.message
    }, { status: 500 });
  }
} 