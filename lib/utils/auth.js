import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '30d';
const encoder = new TextEncoder();
const secret = encoder.encode(JWT_SECRET);

// Generate JWT token
export async function generateToken(payload) {
  return await new SignJWT(payload)
  .setProtectedHeader({ alg: 'HS256'})
  .setIssuedAt()
  .setExpirationTime('30d')
  .sign(secret);
}

// Verify JWT token
export async function verifyToken(token) {
  try {
    console.log('Verifying token:', token ? 'present' : 'missing');
    if (!token) {
      console.log('No token provided for verification');
      return null;
    }
    
    const { payload } = await jwtVerify(token, secret);
    console.log('Token verification successful:', { userId: payload.userId, role: payload.role });
    return payload;
  } catch (error) {
    console.log('Token verification failed:', error.message);
    return null;
  }
}

// Set JWT as HTTP-only cookie
export async function setTokenCookie(token) {
  const cookieStore = await cookies();
  cookieStore.set('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 30, // 30 days
    sameSite: 'lax', // More permissive for cross-domain requests
    path: '/'
  });
}

// Remove JWT cookie
export function removeTokenCookie() {
  cookies().delete('token');
}

// Get user ID from request cookies (for API routes)
export async function getUserIdFromRequest(request) {
  try {
    const cookie = request.cookies.get('token');
    console.log('Getting user ID from request - token cookie:', cookie ? 'present' : 'missing');
    
    if (!cookie) return null;
    
    const decoded = await verifyToken(cookie.value);
    return decoded?.userId || null;
  } catch (error) {
    console.error('Error getting user ID from request:', error);
    return null;
  }
}

// Get user ID from server component cookies
export async function getUserIdFromCookies() {
  try {
    const cookie = cookies().get('token');
    console.log('Getting user ID from cookies - token cookie:', cookie ? 'present' : 'missing');
    
    if (!cookie) return null;
    
    const decoded = await verifyToken(cookie.value);
    return decoded?.userId || null;
  } catch (error) {
    console.error('Error getting user ID from cookies:', error);
    return null;
  }
}

// Get user ID from token string
export async function getUserIdFromToken(token) {
  if (!token) return null;
  const decoded = await verifyToken(token);
  return decoded?.userId || null;
}