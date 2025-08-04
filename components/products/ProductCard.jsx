'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/lib/store/cart';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isDetailsLoading, setIsDetailsLoading] = useState(false);
  
  // Filter out deleted images
  const activeImages = product.images?.filter(img => !img.isDeleted) || [];
  
  const price = product.discountPrice && product.discountPrice > 0 ? (
    <div className="flex flex-col items-end gap-1">
      <span className="text-lg font-semibold text-gray-900">
        KSh {product.price.toLocaleString()}
      </span>
      <span className="text-sm text-gray-500 line-through">
        KSh {(product.price + product.discountPrice).toLocaleString()}
      </span>
    </div>
  ) : (
    <span className="text-lg font-semibold text-gray-900">
      KSh {product.price.toLocaleString()}
    </span>
  );





  // Check if product requires size or color selection
  const requiresSelection = (product.sizes && product.sizes.length > 0) || 
                          (product.colors && product.colors.length > 0);

  // Reset loading states when product changes
  useEffect(() => {
    setIsLoading(false);
    setIsDetailsLoading(false);
  }, [product._id]);

  const handleAddToCart = async () => {
    if (requiresSelection) {
      // Show loading state immediately
      setIsLoading(true);
      
      // Add a small delay to ensure loading state is visible
      await new Promise(resolve => setTimeout(resolve, 100));
      
      try {
        // Redirect to product details page for size/color selection
        await router.push(`/main/products/${product._id}`);
      } catch (error) {
        console.error('Navigation error:', error);
        // Reset loading state if navigation fails
        setIsLoading(false);
      }
    } else {
      // Add directly to cart if no size/color options
      addToCart(product);
    }
  };

  const handleDetailsClick = async () => {
    // Show loading state immediately
    setIsDetailsLoading(true);
    
    // Add a small delay to ensure loading state is visible
    await new Promise(resolve => setTimeout(resolve, 100));
    
    try {
      // Navigate to product details
      await router.push(`/main/products/${product._id}`);
    } catch (error) {
      console.error('Navigation error:', error);
      // Reset loading state if navigation fails
      setIsDetailsLoading(false);
    }
  };

  return (
    <div className="group relative">
      <div className="aspect-h-1 aspect-w-1 w-full overflow-hidden rounded-md bg-gray-200 lg:aspect-none group-hover:opacity-75 lg:h-80">
        <Image
          src={activeImages[0]?.url || '/images/placeholder.jpg'}
          alt={activeImages[0]?.altText || product.name}
          width={300}
          height={400}
          className="h-full w-full object-cover object-center lg:h-full lg:w-full"
        />
      </div>
      <div className="mt-4 flex justify-between">
        <div>
          <h3 className="text-sm text-gray-700">
            <button
              onClick={handleDetailsClick}
              disabled={isDetailsLoading}
              className="text-left hover:text-gray-900 transition-colors duration-200 disabled:opacity-50"
            >
              <span aria-hidden="true" className="absolute inset-0" />
              {isDetailsLoading ? (
                <div className="flex items-center gap-2">
                  <svg className="animate-spin h-3 w-3 text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Loading...
                </div>
              ) : (
                product.name
              )}
            </button>
          </h3>
          <p className="mt-1 text-sm text-gray-500">{product.category}</p>
          {requiresSelection && (
            <p className="mt-1 text-xs text-blue-600 font-medium">
              ⚙️ Select size/color options
            </p>
          )}
        </div>
        {price}
      </div>
      <button
        onClick={handleAddToCart}
        disabled={isLoading}
        className={`mt-2 w-full py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors duration-200 ${
          isLoading 
            ? 'bg-gray-400 text-white cursor-not-allowed' 
            : 'bg-black text-white hover:bg-gray-800 focus:ring-gray-800'
        }`}
      >
        {isLoading ? (
          <div className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Loading...
          </div>
        ) : (
          requiresSelection ? 'Select Options' : 'Add to cart'
        )}
      </button>
    </div>
  );
}