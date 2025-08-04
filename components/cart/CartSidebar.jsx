'use client';
import { useState, useEffect } from 'react';
import { useCart } from '@/lib/store/cart';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function CartSidebar() {
  const { isOpen, closeCart, cartItems, removeFromCart, updateQuantity, clearCart } = useCart();
  const [total, setTotal] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const newTotal = cartItems.reduce(
      (sum, item) => {
        const product = item.product || item;
        // Use original price as main price, discount price is the crossed out original
        const price = product.price || 0;
        return sum + price * item.quantity;
      },
      0
    );
    setTotal(newTotal);
  }, [cartItems]);

  const handleContinueShopping = () => {
    closeCart();
    router.push('/products');
  };

  const handleCheckout = () => {
    closeCart();
  };

  const handleRemoveAll = async () => {
    if (confirm('Are you sure you want to remove all items from your cart?')) {
      await clearCart();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 overflow-hidden z-50">
      <div className="absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          onClick={closeCart}
        />
        <div className="fixed inset-y-0 right-0 pl-10 max-w-full flex sm:pl-10">
          <div className="w-screen max-w-md">
            <div className="h-full flex flex-col bg-white shadow-xl overflow-y-scroll">
              <div className="flex-1 py-6 overflow-y-auto px-4 sm:px-6">
                <div className="flex items-start justify-between">
                  <h2 className="text-lg font-medium text-gray-900">Shopping cart</h2>
                  <button
                    type="button"
                    className="-mr-2 p-2 text-gray-400 hover:text-gray-500"
                    onClick={closeCart}
                  >
                    <span className="sr-only">Close panel</span>
                    <svg
                      className="h-6 w-6"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>

                <div className="mt-8">
                  <div className="flow-root">
                    {cartItems.length === 0 ? (
                      <div className="text-center py-12">
                        <p className="text-gray-500">Your cart is empty</p>
                        <button
                          type="button"
                          className="mt-4 inline-block text-indigo-600 hover:text-indigo-500"
                          onClick={handleContinueShopping}
                        >
                          Continue shopping
                        </button>
                      </div>
                    ) : (
                      <ul className="-my-6 divide-y divide-gray-200">
                        {cartItems.map((item) => (
                          <li key={`${(item.product || item)._id}-${item.size}-${item.color}`} className="py-4 sm:py-6 flex">
                            <div className="flex-shrink-0 w-16 h-16 sm:w-24 sm:h-24 border border-gray-200 rounded-md overflow-hidden">
                              <Image
                                src={(item.product || item).images?.[0]?.url || (item.product || item).image || '/denim-jacket.jpg'}
                                alt={(item.product || item).name || 'Product'}
                                width={96}
                                height={96}
                                className="w-full h-full object-center object-cover"
                              />
                            </div>

                            <div className="ml-3 sm:ml-4 flex-1 flex flex-col min-w-0">
                              <div>
                                <div className="flex justify-between text-sm sm:text-base font-medium text-gray-900">
                                  <h3 className="truncate">
                                    <Link href={`/main/products/${(item.product || item)._id}`} className="text-sm font-medium text-gray-900">
                                      {(item.product || item).name}
                                    </Link>
                                  </h3>
                                  <p className="ml-2 sm:ml-4 text-sm sm:text-base">
                                    {(() => {
                                      const product = item.product || item;
                                      if (product.discountPrice) {
                                        return (
                                          <div className="flex flex-col items-end">
                                            <span className="text-sm font-medium text-gray-900">
                                              KSh {product.price.toLocaleString()}
                                            </span>
                                            <span className="text-xs text-gray-500 line-through">
                                              KSh {(product.price + product.discountPrice).toLocaleString()}
                                            </span>
                                          </div>
                                        );
                                      } else {
                                        return (
                                          <span className="text-sm font-medium text-gray-900">
                                            KSh {product.price.toLocaleString()}
                                          </span>
                                        );
                                      }
                                    })()}
                                  </p>
                                </div>
                                {item.size && (
                                  <p className="mt-1 text-xs sm:text-sm text-gray-500">Size: {item.size}</p>
                                )}
                                {item.color && (
                                  <p className="mt-1 text-xs sm:text-sm text-gray-500">Color: {item.color}</p>
                                )}
                              </div>
                              <div className="flex-1 flex items-end justify-between text-xs sm:text-sm mt-2">
                                <div className="flex items-center">
                                  <label htmlFor={`quantity-${(item.product || item)._id}`} className="mr-1 sm:mr-2 text-xs sm:text-sm">
                                    Qty
                                  </label>
                                  <select
                                    id={`quantity-${(item.product || item)._id}`}
                                    value={item.quantity}
                                    onChange={(e) =>
                                      updateQuantity(item, parseInt(e.target.value))
                                    }
                                    className="max-w-full rounded-md border border-gray-300 py-1 sm:py-1.5 text-xs sm:text-sm leading-5 font-medium text-gray-700 text-left shadow-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                                  >
                                    {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                                      <option key={num} value={num}>
                                        {num}
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                <button
                                  type="button"
                                  className="font-medium text-indigo-600 hover:text-indigo-500 text-xs sm:text-sm"
                                  onClick={() => removeFromCart(item)}
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>

              {cartItems.length > 0 && (
                <div className="border-t border-gray-200 py-4 sm:py-6 px-4 sm:px-6">
                  <div className="flex justify-between text-sm sm:text-base font-medium text-gray-900">
                    <p>Subtotal</p>
                    <p>KSh {total.toLocaleString()}</p>
                  </div>
                  <p className="mt-0.5 text-xs sm:text-sm text-gray-500">
                    Shipping and taxes calculated at checkout.
                  </p>
                  <div className="mt-4 sm:mt-6 space-y-3">
                    <Link
                      href="/checkout"
                      className="flex justify-center items-center px-4 sm:px-6 py-2 sm:py-3 border border-transparent rounded-md shadow-sm text-sm sm:text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700"
                      onClick={handleCheckout}
                    >
                      Checkout
                    </Link>
                    <button
                      type="button"
                      onClick={handleRemoveAll}
                      className="w-full flex justify-center items-center px-4 sm:px-6 py-2 sm:py-3 border border-red-300 rounded-md shadow-sm text-sm sm:text-base font-medium text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      Remove All Items
                    </button>
                  </div>
                  <div className="mt-4 sm:mt-6 flex justify-center text-xs sm:text-sm text-center text-gray-500">
                    <p>
                      or{' '}
                      <button
                        type="button"
                        className="text-indigo-600 font-medium hover:text-indigo-500"
                        onClick={handleContinueShopping}
                      >
                        Continue Shopping<span aria-hidden="true"> &rarr;</span>
                      </button>
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}