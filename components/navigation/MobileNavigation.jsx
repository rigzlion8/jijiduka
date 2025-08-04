'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUser } from '@/components/auth/UserContext';
import CartIcon from '@/components/cart/CartIcon';
import { useState } from 'react';

export default function MobileNavigation() {
  const { user, logout } = useUser();
  const router = useRouter();
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [promptType, setPromptType] = useState(''); // 'cart' or 'orders'

  const closeMobileMenu = () => {
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenu) {
      mobileMenu.classList.add('hidden');
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push('/');
    closeMobileMenu();
  };

  const handleLinkClick = () => {
    closeMobileMenu();
  };

  const handleCartClick = (e) => {
    if (!user) {
      e.preventDefault();
      closeMobileMenu();
      setPromptType('cart');
      setShowAuthPrompt(true);
    } else {
      handleLinkClick();
    }
  };

  const handleOrdersClick = (e) => {
    if (!user) {
      e.preventDefault();
      closeMobileMenu();
      setPromptType('orders');
      setShowAuthPrompt(true);
    } else {
      handleLinkClick();
    }
  };

  const closeAuthPrompt = () => {
    setShowAuthPrompt(false);
    setPromptType('');
  };

  const getPromptContent = () => {
    if (promptType === 'cart') {
      return {
        title: 'Sign In Required',
        message: 'To view your shopping cart and manage your items, please sign in to your account or create a free account.',
        redirectUrl: '/cart',
        icon: (
          <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m6 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01" />
          </svg>
        )
      };
    } else {
      return {
        title: 'Sign In Required',
        message: 'To view your order history and track your orders, please sign in to your account or create a free account.',
        redirectUrl: '/orders',
        icon: (
          <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        )
      };
    }
  };

  const promptContent = getPromptContent();

  return (
    <>
      {/* Authentication Prompt Modal */}
      {showAuthPrompt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-xl">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
                {promptContent.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{promptContent.title}</h3>
              <p className="text-gray-600 mb-6">
                {promptContent.message}
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  href={`/login?from=${encodeURIComponent(promptContent.redirectUrl)}`}
                  className="flex-1 bg-black text-white py-3 px-4 rounded-xl font-medium hover:bg-gray-800 transition text-center"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="flex-1 border border-black text-black py-3 px-4 rounded-xl font-medium hover:bg-black hover:text-white transition text-center"
                >
                  Sign Up Free
                </Link>
              </div>
              
              <button
                onClick={closeAuthPrompt}
                className="mt-4 text-gray-500 hover:text-gray-700 text-sm"
              >
                Maybe later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation Menu */}
      <div className="md:hidden hidden" id="mobile-menu">
        <div className="px-4 py-3 border-t border-gray-200">
          <nav className="flex flex-col space-y-3">
            <Link href="/products" className="navbar-link py-2" onClick={handleLinkClick}>Shop</Link>
            <Link href="/about" className="navbar-link py-2" onClick={handleLinkClick}>About</Link>
            <Link href="/cart" className="navbar-link py-2" onClick={handleCartClick}>Cart</Link>
            <Link href="/orders" className="navbar-link py-2" onClick={handleOrdersClick}>Orders</Link>
            {user?.role === 'admin' && (
              <Link href="/admin/dashboard" className="navbar-link py-2" onClick={handleLinkClick}>Admin</Link>
            )}
            <div className="flex items-center justify-center py-2">
              <CartIcon onClick={handleLinkClick} />
            </div>
          </nav>
          <div className="flex flex-col space-y-2 mt-4 pt-4 border-t border-gray-200">
            {user ? (
              <>
                <span className="navbar-link py-2 text-center">Welcome, {user.firstName}</span>
                <button 
                  onClick={handleLogout}
                  className="navbar-btn navbar-btn-login text-center"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="navbar-btn navbar-btn-login text-center" onClick={handleLinkClick}>Login</Link>
                <Link href="/register" className="navbar-btn navbar-btn-signup text-center" onClick={handleLinkClick}>Sign Up</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
} 