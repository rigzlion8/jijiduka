// middleware.js
import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

export const config = {
  matcher: [
    '/account/:path*',
    '/checkout/:path*',
    '/orders/:path*',
    '/cart/:path*',
    '/main/products/:path*',
    '/admin/dashboard/:path*',
    '/admin/products/:path*',
    '/admin/users/:path*'
  ]
};

// JWT verification function for middleware (Edge Runtime compatible)
async function verifyToken(token) {
  try {
    if (!token) {
      console.log('No token provided for verification');
      return null;
    }
    
    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) {
      console.log('JWT_SECRET not found in environment');
      return null;
    }
    
    const encoder = new TextEncoder();
    const secret = encoder.encode(JWT_SECRET);
    
    const { payload } = await jwtVerify(token, secret);
    console.log('Token verification successful:', { userId: payload.userId, role: payload.role });
    return payload;
  } catch (error) {
    console.log('Token verification failed:', error.message);
    return null;
  }
}

export async function middleware(request) {
  const path = request.nextUrl.pathname;
  const token = request.cookies.get('token')?.value;
  const allCookies = request.cookies.getAll();
  
  console.log(`Middleware: ${path} - Token exists: ${!!token}`);
  console.log(`Middleware: JWT_SECRET exists: ${!!process.env.JWT_SECRET}`);

  // Skip middleware for API routes to avoid conflicts
  if (path.startsWith('/api/')) {
    console.log('Middleware: Skipping API route');
    return NextResponse.next();
  }

  // Skip middleware for test pages
  if (path.startsWith('/test-auth')) {
    console.log('Middleware: Skipping test page');
    return NextResponse.next();
  }

  // Public admin routes
  if (path.startsWith('/admin/login')) {
    console.log('Middleware: Allowing access to admin login');
    return NextResponse.next();
  }

  // Admin routes
  if (path.startsWith('/admin')) {
    if (!token) {
      console.log(`Middleware: Redirecting to admin login - no token`);
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }

    try {
      const decoded = await verifyToken(token);
      console.log(`Middleware: Admin route - decoded:`, decoded);
      
      if (!decoded || decoded.role !== 'admin') {
        console.log(`Middleware: Redirecting to admin login - invalid token or not admin`);
        return NextResponse.redirect(new URL('/admin/login', request.url));
      }
      console.log('Middleware: Admin access granted');
      return NextResponse.next();
    } catch (error) {
      console.log(`Middleware: Error verifying admin token:`, error.message);
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  // Protected routes (checkout, orders, account, cart, product details)
  if (['/account', '/checkout', '/orders', '/cart', '/main/products'].some(p => path.startsWith(p))) {
    if (!token) {
      console.log(`Middleware: Redirecting to login - no token for ${path}`);
      return NextResponse.redirect(new URL('/login', request.url));
    }

    try {
      const decoded = await verifyToken(token);
      console.log(`Middleware: Protected route ${path} - decoded:`, decoded);
      
      if (!decoded) {
        console.log(`Middleware: Redirecting to login - invalid token for ${path}`);
        return NextResponse.redirect(new URL('/login', request.url));
      }
      
      console.log(`Middleware: Token valid for ${path}, allowing access`);
      return NextResponse.next();
    } catch (error) {
      console.log(`Middleware: Error verifying token for ${path}:`, error.message);
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}