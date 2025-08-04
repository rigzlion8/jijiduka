'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useUser } from '@/components/auth/UserContext';

function MpesaPaymentContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useUser();
  
  const orderId = searchParams.get('orderId');
  const [order, setOrder] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState('pending');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [phoneNumber, setPhoneNumber] = useState('');

  useEffect(() => {
    if (!orderId) {
      router.push('/checkout');
      return;
    }

    fetchOrder();
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      const response = await fetch(`/api/orders/${orderId}`);
      if (response.ok) {
        const orderData = await response.json();
        setOrder(orderData);
        console.log('Fetched order data:', orderData);
      } else {
        setError('Order not found');
      }
    } catch (err) {
      setError('Failed to fetch order');
    } finally {
      setIsLoading(false);
    }
  };

  const initiateMpesaPayment = async () => {
    if (!order || !phoneNumber.trim()) return;

    try {
      setIsLoading(true);
      setError('');

      const requestBody = {
        orderId: orderId,
        amount: order.totalAmount,
        phoneNumber: phoneNumber
      };
      
      console.log('Sending M-Pesa request:', requestBody);
      
      const response = await fetch('/api/payments/mpesa/initiate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const result = await response.json();
      console.log('M-Pesa response:', result);

      if (response.ok) {
        setPaymentStatus('processing');
        // Start polling for payment status
        pollPaymentStatus();
      } else {
        setError(result.error || 'Failed to initiate M-Pesa payment');
        setPaymentStatus('failed');
      }
    } catch (err) {
      setError('An error occurred during payment');
      console.error('M-Pesa payment error:', err);
      setPaymentStatus('failed');
    } finally {
      setIsLoading(false);
    }
  };

  const pollPaymentStatus = async () => {
    const maxAttempts = 30; // 30 seconds
    let attempts = 0;

    const poll = async () => {
      try {
        const response = await fetch(`/api/orders/${orderId}`);
        if (response.ok) {
          const orderData = await response.json();
          
          if (orderData.paymentStatus === 'completed') {
            setPaymentStatus('completed');
            // Redirect to success page after a short delay
            setTimeout(() => {
              router.push(`/checkout/success?orderId=${orderId}`);
            }, 2000);
            return;
          } else if (orderData.paymentStatus === 'failed') {
            setPaymentStatus('failed');
            setError('Payment failed. Please try again.');
            return;
          }
        }

        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(poll, 1000); // Poll every second
        } else {
          setPaymentStatus('failed');
          setError('Payment timeout. Please check your phone for M-Pesa prompt.');
        }
      } catch (err) {
        console.error('Error polling payment status:', err);
        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(poll, 1000);
        } else {
          setPaymentStatus('failed');
          setError('Error checking payment status.');
        }
      }
    };

    poll();
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p>Please log in to continue with payment.</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
          <p>Loading payment details...</p>
        </div>
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => router.push('/checkout')}
            className="bg-black text-white px-6 py-2 rounded-md hover:bg-gray-800 transition"
          >
            Back to Checkout
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h1 className="text-2xl font-bold mb-6 text-center">M-Pesa Payment</h1>
          
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
              {error}
            </div>
          )}

          {order && (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-lg font-semibold mb-2">Order Summary</h2>
                <p className="text-3xl font-bold text-green-600">
                  KSh {order.totalAmount.toLocaleString()}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Order #{order._id.slice(-8)}
                </p>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <h3 className="font-semibold mb-2">Payment Instructions</h3>
                <ol className="list-decimal list-inside space-y-2 text-sm text-gray-600">
                  <li>You will receive an M-Pesa prompt on your phone</li>
                  <li>Enter your M-Pesa PIN when prompted</li>
                  <li>Wait for payment confirmation</li>
                  <li>You will be redirected automatically</li>
                </ol>
              </div>
              
              {/* Phone Number Input */}
              <div className="border-t border-gray-200 pt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  M-Pesa Phone Number
                </label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="254700000000"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Enter your M-Pesa registered phone number
                </p>
              </div>

              {paymentStatus === 'pending' && (
                <button
                  onClick={initiateMpesaPayment}
                  disabled={isLoading || !phoneNumber.trim() || phoneNumber.length < 10}
                  className="w-full bg-green-600 text-white py-3 px-6 rounded-md hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Initiating Payment...' : 'Pay with M-Pesa'}
                </button>
              )}

              {paymentStatus === 'processing' && (
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-2"></div>
                  <p className="text-green-600 font-semibold">Processing Payment...</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Check your phone for M-Pesa prompt
                  </p>
                </div>
              )}

              {paymentStatus === 'completed' && (
                <div className="text-center">
                  <div className="text-green-600 text-4xl mb-2">✓</div>
                  <p className="text-green-600 font-semibold">Payment Successful!</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Redirecting to success page...
                  </p>
                </div>
              )}

              {paymentStatus === 'failed' && (
                <div className="text-center">
                  <div className="text-red-600 text-4xl mb-2">✗</div>
                  <p className="text-red-600 font-semibold">Payment Failed</p>
                  <button
                    onClick={initiateMpesaPayment}
                    className="mt-4 bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition"
                  >
                    Try Again
                  </button>
                </div>
              )}

              <div className="text-center">
                <button
                  onClick={() => router.push('/checkout')}
                  className="text-gray-500 hover:text-gray-700 text-sm"
                >
                  Back to Checkout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default function MpesaPaymentPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    }>
      <MpesaPaymentContent />
    </Suspense>
  );
} 