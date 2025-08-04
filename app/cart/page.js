'use client';
import { useEffect, useState } from 'react';
import { useCart } from '@/lib/store/cart';
import { useRouter } from 'next/navigation';
import AuthCheck from '@/components/auth/AuthCheck';

export default function CartPage() {
  const { cartItems, fetchCart, isOpen, openCart, isLoading, error } = useCart();
  const router = useRouter();
  const [debugInfo, setDebugInfo] = useState('');

  useEffect(() => {
    const loadCart = async () => {
      try {
        await fetchCart();
        setDebugInfo(`Cart loaded: ${cartItems.length} items`);
      } catch (err) {
        setDebugInfo(`Error loading cart: ${err.message}`);
      }
    };
    loadCart();
  }, [fetchCart]);

  useEffect(() => {
    if (cartItems.length > 0) {
      openCart();
    }
  }, [cartItems, openCart]);

  return (
    <AuthCheck>
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white p-4 sm:p-8 rounded shadow-md w-full max-w-2xl text-center">
          <h1 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Cart</h1>
          
          {/* Debug Info - Hidden on mobile for cleaner look */}
          <div className="mb-4 p-2 bg-gray-100 text-xs sm:text-sm text-gray-600 rounded hidden sm:block">
            <p>Debug: {debugInfo}</p>
            <p>Loading: {isLoading ? 'Yes' : 'No'}</p>
            <p>Error: {error || 'None'}</p>
            <p>Cart Items: {cartItems.length}</p>
          </div>
          
          {cartItems.length === 0 ? (
            <div>
              <p className="mb-4 text-sm sm:text-base">Your shopping cart is empty.</p>
              <button 
                onClick={() => router.push('/products')}
                className="bg-black text-white px-4 sm:px-6 py-2 sm:py-3 rounded-md hover:bg-gray-800 transition text-sm sm:text-base"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <div>
              <p className="mb-4 text-sm sm:text-base">You have {cartItems.length} item(s) in your cart.</p>
              <p className="text-xs sm:text-sm text-gray-600">Use the cart sidebar to manage your items.</p>
            </div>
          )}
        </div>
      </main>
    </AuthCheck>
  );
} 