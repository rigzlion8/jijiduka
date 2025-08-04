'use client';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/lib/store/cart';

export default function ProductDetails({ product }) {
  const { addToCart } = useCart();
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Filter out deleted images
  const activeImages = product.images?.filter(img => !img.isDeleted) || [];

  const price = product.discountPrice ? (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-2xl sm:text-3xl font-bold text-gray-900">
        KSh {product.price.toLocaleString()}
      </span>
      <span className="text-base sm:text-lg text-gray-500 line-through">
        KSh {(product.price + product.discountPrice).toLocaleString()}
      </span>
    </div>
  ) : (
    <span className="text-2xl sm:text-3xl font-bold text-gray-900">
      KSh {product.price.toLocaleString()}
    </span>
  );

  const handleAddToCart = () => {
    // Validate size selection if sizes are available
    if (product.sizes && product.sizes.length > 0 && !selectedSize) {
      alert('Please select a size before adding to cart.');
      return;
    }

    // Validate color selection if colors are available
    if (product.colors && product.colors.length > 0 && !selectedColor) {
      alert('Please select a color before adding to cart.');
      return;
    }

    addToCart(product, quantity, selectedSize, selectedColor);
  };

  const isOutOfStock = (product.stock || 0) === 0;

  return (
    <div className="space-y-6">
      {/* Back to Shop Button */}
      <div className="flex justify-start">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 hover:text-gray-900 transition-colors duration-200"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Shop
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12">
      {/* Product Images */}
      <div className="space-y-4">
        {/* Main Image */}
        <div className="aspect-square w-full overflow-hidden rounded-2xl bg-gray-100 shadow-lg">
          {activeImages.length > 0 ? (
            <Image
              src={activeImages[selectedImage]?.url}
              alt={product.name}
              width={600}
              height={600}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <p className="text-gray-500">No image available</p>
            </div>
          )}
        </div>

        {/* Image Gallery */}
        {activeImages.length > 1 && (
          <div className="grid grid-cols-4 gap-3">
            {activeImages.map((image, index) => (
              <button
                key={index}
                onClick={() => setSelectedImage(index)}
                className={`aspect-square overflow-hidden rounded-xl transition-all duration-200 ${
                  selectedImage === index 
                    ? 'ring-2 ring-black shadow-lg scale-105' 
                    : 'ring-1 ring-gray-200 hover:ring-gray-300 hover:scale-105'
                }`}
              >
                <Image
                  src={image.url}
                  alt={`${product.name} - Image ${index + 1}`}
                  width={150}
                  height={150}
                  className="h-full w-full object-cover object-center"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product Information */}
      <div className="space-y-6">
        {/* Product Header */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
          <p className="text-base sm:text-lg text-gray-600 capitalize mb-3">{product.category}</p>
          <div className="flex flex-wrap gap-2">
            {product.isFeatured && (
              <span className="inline-block bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
                Featured Product
              </span>
            )}
            {product.isNewArrival && (
              <span className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                New Arrival
              </span>
            )}
          </div>
        </div>

        {/* Price */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-medium text-gray-900 mb-3">Price</h3>
          {price}
        </div>

        {/* Description */}
        {product.description && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-medium text-gray-900 mb-3">Description</h3>
            <p className="text-gray-600 leading-relaxed">{product.description}</p>
          </div>
        )}

        {/* Size Selection */}
        {product.sizes && product.sizes.length > 0 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-medium text-gray-900 mb-3">Select Size</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {product.sizes.map((size, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedSize(size.size)}
                  disabled={size.stock === 0}
                  className={`px-4 py-3 text-sm font-medium rounded-xl border transition-all duration-200 ${
                    selectedSize === size.size
                      ? 'border-black bg-black text-white shadow-lg'
                      : size.stock === 0
                      ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                      : 'border-gray-300 text-gray-700 hover:border-black hover:shadow-md'
                  }`}
                >
                  {size.size}
                  {size.stock === 0 && ' (Out)'}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Color Selection */}
        {product.colors && product.colors.length > 0 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-medium text-gray-900 mb-3">Select Color</h3>
            <div className="flex flex-wrap gap-3">
              {product.colors.map((color, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedColor(color)}
                  className={`px-4 py-3 text-sm font-medium rounded-xl border transition-all duration-200 ${
                    selectedColor === color
                      ? 'border-black bg-black text-white shadow-lg'
                      : 'border-gray-300 text-gray-700 hover:border-black hover:shadow-md'
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Quantity */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-medium text-gray-900 mb-3">Quantity</h3>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-10 h-10 rounded-xl border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
            >
              -
            </button>
            <span className="w-16 text-center font-medium text-lg">{quantity}</span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="w-10 h-10 rounded-xl border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
            >
              +
            </button>
          </div>
        </div>

        {/* Stock Status */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">Availability:</span>
            {isOutOfStock ? (
              <span className="text-red-600 font-medium">Out of Stock</span>
            ) : (product.stock || 0) <= 5 ? (
              <span className="text-orange-600 font-medium">Low Stock ({product.stock} left)</span>
            ) : (
              <span className="text-green-600 font-medium">In Stock</span>
            )}
          </div>
        </div>

        {/* Add to Cart */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`w-full py-4 px-6 rounded-xl font-medium transition-all duration-200 ${
              isOutOfStock
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-black text-white hover:bg-gray-800 hover:shadow-lg transform hover:scale-105'
            }`}
          >
            {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>

        {/* Product Details */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Product Details</h3>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <dt className="text-gray-600">Category</dt>
              <dd className="font-medium capitalize">{product.category}</dd>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <dt className="text-gray-600">Stock</dt>
              <dd className="font-medium">{product.stock || 0} units</dd>
            </div>
            {product.sizes && product.sizes.length > 0 && (
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <dt className="text-gray-600">Available Sizes</dt>
                <dd className="font-medium text-right">{product.sizes.map(s => s.size).join(', ')}</dd>
              </div>
            )}
            {product.colors && product.colors.length > 0 && (
              <div className="flex justify-between items-center py-2">
                <dt className="text-gray-600">Available Colors</dt>
                <dd className="font-medium text-right">{product.colors.join(', ')}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </div>
  </div>
);
}