'use client';
import { useEffect, useState } from 'react';
import { useCart } from '@/lib/store/cart';
import CheckoutForm from '@/components/checkout/CheckoutForm';
import OrderSummary from '@/components/checkout/OrderSummary';
import axios from 'axios';
import { useRouter } from 'next/navigation';

export default function CheckoutPage() {
  const { cartItems, fetchCart, clearCart } = useCart();
  const [loading, setLoading] = useState(true);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const loadData = async () => {
      try {
        await fetchCart();
        
        // Fetch user addresses
        const response = await axios.get('/api/users/addresses');
        setAddresses(response.data);
        setSelectedAddress(response.data.find(addr => addr.isDefault) || null);
        
        setLoading(false);
      } catch (error) {
        console.error('Error loading checkout data:', error);
        router.push('/login');
      }
    };

    loadData();
  }, [fetchCart, router]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h2 className="text-2xl font-bold">Your cart is empty</h2>
          <button
            onClick={() => router.push('/products')}
            className="mt-4 bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="lg:grid lg:grid-cols-2 lg:gap-x-12 xl:gap-x-16">
          <div className="lg:col-span-1">
            <CheckoutForm
              addresses={addresses}
              selectedAddress={selectedAddress}
              setSelectedAddress={setSelectedAddress}
            />
          </div>
          
          <div className="mt-10 lg:mt-0 lg:col-span-1">
            <OrderSummary 
              cartItems={cartItems} 
              selectedAddress={selectedAddress}
              clearCart={clearCart}
            />
          </div>
        </div>
      </div>
    </div>
  );
}