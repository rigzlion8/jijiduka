'use client';
import { useCart } from '@/lib/store/cart';
import { useEffect, useState } from 'react';

export default function CartIcon({ onClick }) {
  const { cartItems, fetchCart, openCart } = useCart();
  const [itemCount, setItemCount] = useState(0);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  useEffect(() => {
    setItemCount(cartItems.length);
  }, [cartItems]);

  const handleClick = () => {
    openCart();
    if (onClick) {
      onClick();
    }
  };

  return (
    <button
      onClick={handleClick}
      className="relative p-1 sm:p-2 text-black hover:text-gray-600 transition-colors"
      aria-label="Shopping cart"
    >
      <svg
        className="w-5 h-5 sm:w-6 sm:h-6"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m8 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01"
        />
      </svg>
      {itemCount > 0 && (
        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 sm:h-5 sm:w-5 flex items-center justify-center">
          {itemCount}
        </span>
      )}
    </button>
  );
} 