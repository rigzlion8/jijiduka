import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function POST() {
  const res = NextResponse.json({ success: true });
  
  // Clear the token cookie with the same settings used for setting it
  res.cookies.set('token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 0, // Expire immediately
    sameSite: 'lax', // More permissive for cross-domain requests
    path: '/'
  });
  
  return res;
}