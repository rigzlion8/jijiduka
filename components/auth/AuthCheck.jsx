'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useUser } from './UserContext';

export default function AuthCheck({ children }) {
  const { user, loading } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    console.log('AuthCheck: loading =', loading, 'user =', user ? 'present' : 'null', 'pathname =', pathname);
    
    // Skip authentication check for login and register pages to prevent infinite loops
    if (pathname === '/login' || pathname === '/register') {
      console.log('AuthCheck: Skipping auth check for login/register page');
      setIsChecking(false);
      return;
    }

    // Skip authentication check for test pages
    if (pathname.startsWith('/test-auth') || pathname.startsWith('/test-cart')) {
      console.log('AuthCheck: Skipping auth check for test page');
      setIsChecking(false);
      return;
    }
    
    // If we have a user, allow access immediately
    if (user) {
      console.log('AuthCheck: User authenticated, allowing access');
      setIsChecking(false);
      return;
    }
    
    // If loading is complete and no user, redirect to login
    if (!loading) {
      console.log('AuthCheck: No user found, redirecting to login');
      const loginUrl = `/login?from=${encodeURIComponent(pathname)}`;
      router.replace(loginUrl);
      return;
    }
    
    // If still loading, wait a bit more
    console.log('AuthCheck: Still loading, waiting...');
    const timer = setTimeout(() => {
      if (!user && !loading) {
        console.log('AuthCheck: Loading complete, no user, redirecting to login');
        const loginUrl = `/login?from=${encodeURIComponent(pathname)}`;
        router.replace(loginUrl);
      } else if (user) {
        console.log('AuthCheck: User found after loading, allowing access');
        setIsChecking(false);
      } else {
        console.log('AuthCheck: Still loading after timeout, allowing access (server-side auth will handle)');
        setIsChecking(false);
      }
    }, 2000); // 2 second timeout

    return () => clearTimeout(timer);
  }, [user, loading, router, pathname]);

  // Show loading while checking authentication
  if (loading || isChecking) {
    console.log('AuthCheck: Showing loading state');
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
          <p className="text-gray-600">Checking authentication...</p>
          <p className="text-xs text-gray-400 mt-2">Loading: {loading ? 'Yes' : 'No'}</p>
          <p className="text-xs text-gray-400">User: {user ? 'Present' : 'None'}</p>
        </div>
      </div>
    );
  }

  // If user is authenticated, render the children
  if (user) {
    console.log('AuthCheck: Rendering authenticated content');
    return <>{children}</>;
  }

  // If no user but not loading, this should not happen due to redirect above
  console.log('AuthCheck: No user and not loading, allowing access (server-side auth will handle)');
  return <>{children}</>;
} 