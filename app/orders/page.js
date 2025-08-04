'use client';
import { useState, useEffect } from 'react';
import { useUser } from '@/components/auth/UserContext';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import AuthCheck from '@/components/auth/AuthCheck';

export default function OrdersPage() {
  const { user } = useUser();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user]);

  const fetchOrders = async () => {
    try {
      const response = await fetch('/api/orders');
      if (response.ok) {
        const ordersData = await response.json();
        setOrders(ordersData);
      } else if (response.status === 401) {
        // Only redirect if we're not already on login page
        const currentPath = window.location.pathname;
        if (currentPath !== '/login' && currentPath !== '/register') {
          window.location.href = `/login?from=${encodeURIComponent(currentPath)}`;
        }
        return;
      } else {
        setError('Failed to fetch orders');
      }
    } catch (err) {
      setError('An error occurred while fetching orders');
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function to get user-friendly status
  const getUserFriendlyStatus = (order) => {
    if (order.paymentStatus === 'failed') {
      return { text: 'Payment Failed', color: 'bg-red-100 text-red-800' };
    }
    
    if (order.paymentStatus === 'pending') {
      return { text: 'Payment Pending', color: 'bg-yellow-100 text-yellow-800' };
    }
    
    if (order.paymentStatus === 'completed') {
      switch (order.status) {
        case 'processing':
          return { text: 'Paid - Processing', color: 'bg-blue-100 text-blue-800' };
        case 'shipped':
          return { text: 'Shipped', color: 'bg-yellow-100 text-yellow-800' };
        case 'delivered':
          return { text: 'Delivered', color: 'bg-green-100 text-green-800' };
        case 'cancelled':
          return { text: 'Cancelled', color: 'bg-red-100 text-red-800' };
        default:
          return { text: 'Paid', color: 'bg-green-100 text-green-800' };
      }
    }
    
    return { text: order.status, color: 'bg-gray-100 text-gray-800' };
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'shipped':
        return 'bg-yellow-100 text-yellow-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <AuthCheck>
      <main className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">My Orders</h1>
            <p className="text-gray-600 mt-2">Track your orders and view order history</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg">
              {error}
            </div>
          )}

          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
              <p>Loading your orders...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">📦</div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">No orders yet</h2>
              <p className="text-gray-600 mb-6">Start shopping to see your orders here</p>
              <Link
                href="/products"
                className="inline-block bg-black text-white px-6 py-3 rounded-md hover:bg-gray-800 transition"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order) => {
                const friendlyStatus = getUserFriendlyStatus(order);
                return (
                  <div key={order._id} className="bg-white rounded-lg shadow-sm border border-gray-200">
                    <div className="p-6">
                      {/* Order Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            Order #{order._id.slice(-8)}
                          </h3>
                          <p className="text-sm text-gray-500">
                            {new Date(order.createdAt).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                        <div className="mt-2 sm:mt-0 flex flex-col sm:items-end space-y-1">
                          <p className="text-lg font-semibold text-gray-900">
                            KSh {order.totalAmount.toLocaleString()}
                          </p>
                          <div className="flex space-x-2">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${friendlyStatus.color}`}>
                              {friendlyStatus.text}
                            </span>
                            {order.paymentStatus === 'completed' && (
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                Paid
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Order Items */}
                      <div className="space-y-3 mb-4">
                        {order.items.map((item, index) => (
                          <div key={index} className="flex items-center space-x-4">
                            <div className="flex-shrink-0 w-16 h-16 border border-gray-200 rounded-md overflow-hidden">
                              <Image
                                src={item.product?.images?.[0]?.url || item.product?.image || '/denim-jacket.jpg'}
                                alt={item.product?.name || 'Product'}
                                width={64}
                                height={64}
                                className="w-full h-full object-center object-cover"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-medium text-gray-900 truncate">
                                {item.product?.name}
                              </h4>
                              <p className="text-sm text-gray-500">
                                Qty: {item.quantity}
                                {item.size && ` • Size: ${item.size}`}
                                {item.color && ` • Color: ${item.color}`}
                              </p>
                            </div>
                            <div className="text-sm font-medium text-gray-900">
                              KSh {item.price.toLocaleString()}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Order Details */}
                      <div className="border-t border-gray-200 pt-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                          <div>
                            <h4 className="font-medium text-gray-900 mb-2">Shipping Address</h4>
                            <div className="text-gray-600">
                              <p>{order.shippingAddress.street}</p>
                              <p>{order.shippingAddress.city}, {order.shippingAddress.state}</p>
                              <p>{order.shippingAddress.country} {order.shippingAddress.postalCode}</p>
                            </div>
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900 mb-2">Payment Details</h4>
                            <div className="text-gray-600">
                              <p>Method: {order.paymentMethod.toUpperCase()}</p>
                              {order.paymentId && (
                                <p>Transaction: {order.paymentId.slice(-8)}</p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </AuthCheck>
  );
} 