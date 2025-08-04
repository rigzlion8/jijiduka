import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth/authOptions';
import { getServerSession } from 'next-auth';

export async function middleware(request) {
  const session = await getServerSession(authOptions);
  
  // Protect admin routes
  if (request.nextUrl.pathname.startsWith('/admin') && session?.user?.role !== 'admin') { 
    if(!session || session.user.role !== 'admin') {
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }
}
  return NextResponse.next();
}