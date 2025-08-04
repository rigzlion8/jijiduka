'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const router = useRouter();

  useEffect(() => {
    fetchProducts();
  }, []);

  // Filter products based on search term
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredProducts(products);
    } else {
      const filtered = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredProducts(filtered);
    }
  }, [searchTerm, products]);

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/admin/products');
      if (!response.ok) throw new Error('Failed to fetch products');
      const data = await response.json();
      setProducts(data);
      setFilteredProducts(data);
    } catch (error) {
      setError('Failed to fetch products');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (productId) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    try {
      const response = await fetch(`/api/admin/products/${productId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) throw new Error('Failed to delete product');
      
      setProducts(products.filter(p => p._id !== productId));
    } catch (error) {
      setError('Failed to delete product');
      console.error('Error:', error);
    }
  };

  const handleToggleStatus = async (productId, currentStatus) => {
    try {
      const response = await fetch(`/api/admin/products/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isDeleted: !currentStatus
        })
      });
      
      if (!response.ok) throw new Error('Failed to update product');
      
      setProducts(products.map(p => 
        p._id === productId ? { ...p, isDeleted: !currentStatus } : p
      ));
    } catch (error) {
      setError('Failed to update product status');
      console.error('Error:', error);
    }
  };

  // Helper function to get active images (filter out deleted ones)
  const getActiveImages = (product) => {
    return product.images?.filter(img => !img.isDeleted) || [];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 gap-3 sm:gap-0">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black flex items-center justify-center">
                <span className="text-white text-lg sm:text-xl font-bold">F</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold">Product Management</h1>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-4 w-full sm:w-auto">
              <Link href="/admin/dashboard" className="text-blue-600 hover:text-blue-800 text-sm sm:text-base text-center sm:text-left">
                ← Back to Dashboard
              </Link>
              <Link 
                href="/admin/products/new" 
                className="bg-black text-white px-4 py-3 sm:py-2 rounded-lg hover:bg-gray-800 transition text-sm sm:text-base text-center"
              >
                + Add New Product
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        {error && (
          <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-red-50 text-red-600 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <input
              type="text"
              placeholder="Search products by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                <svg className="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
          
          {/* Search Results Info */}
          <div className="mt-2 text-sm text-gray-600">
            {searchTerm ? (
              <span>
                Showing {filteredProducts.length} of {products.length} products
                {filteredProducts.length !== products.length && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="ml-2 text-blue-600 hover:text-blue-800 underline"
                  >
                    Clear search
                  </button>
                )}
              </span>
            ) : (
              <span>Total products: {products.length}</span>
            )}
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {filteredProducts.map((product) => (
            <div 
              key={product._id} 
              className={`bg-white rounded-lg shadow-sm border overflow-hidden ${
                product.isDeleted ? 'opacity-60' : ''
              }`}
            >
              {/* Product Image */}
              <div className="relative h-40 sm:h-48 bg-gray-100">
                {getActiveImages(product).length > 0 ? (
                  <Image
                    src={getActiveImages(product)[0].url}
                    alt={product.name}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                    No Image
                  </div>
                )}
                {product.isDeleted && (
                  <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-xs">
                    Deleted
                  </div>
                )}
              </div>
              
              {/* Product Info */}
              <div className="p-3 sm:p-4">
                <h3 className="font-semibold text-sm mb-1 line-clamp-2">{product.name}</h3>
                <p className="text-gray-600 text-xs sm:text-sm mb-2 capitalize">{product.category}</p>
                <div className="flex justify-between items-center mb-2 sm:mb-3">
                  <span className="font-bold text-sm">
                    KSh {product.price?.toLocaleString()}
                  </span>
                  <span className="text-xs text-gray-500">
                    Stock: {product.stock || 0}
                  </span>
                </div>
                
                {/* Status Indicators */}
                <div className="flex flex-wrap gap-1 mb-3">
                  {product.isFeatured && (
                    <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded">
                      Featured
                    </span>
                  )}
                  {product.isNewArrival && (
                    <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                      New
                    </span>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Link
                    href={`/admin/products/${product._id}/edit`}
                    className="flex-1 bg-blue-600 text-white py-2.5 sm:py-2 px-3 rounded text-xs hover:bg-blue-700 transition text-center font-medium"
                  >
                    Edit
                  </Link>
                  <Link
                    href={`/admin/products/${product._id}`}
                    className="flex-1 bg-gray-600 text-white py-2.5 sm:py-2 px-3 rounded text-xs hover:bg-gray-700 transition text-center font-medium"
                  >
                    View
                  </Link>
                  <button
                    onClick={() => handleToggleStatus(product._id, product.isDeleted)}
                    className={`flex-1 py-2.5 sm:py-2 px-3 rounded text-xs transition font-medium ${
                      product.isDeleted 
                        ? 'bg-green-600 text-white hover:bg-green-700' 
                        : 'bg-red-600 text-white hover:bg-red-700'
                    }`}
                  >
                    {product.isDeleted ? 'Restore' : 'Delete'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-8 sm:py-12">
            {searchTerm ? (
              <div>
                <p className="text-gray-500 mb-4 text-sm sm:text-base">
                  No products found matching "{searchTerm}"
                </p>
                <button
                  onClick={() => setSearchTerm('')}
                  className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition text-sm sm:text-base inline-block"
                >
                  Clear Search
                </button>
              </div>
            ) : (
              <div>
                <p className="text-gray-500 mb-4 text-sm sm:text-base">No products found</p>
                <Link 
                  href="/admin/products/new" 
                  className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition text-sm sm:text-base inline-block"
                >
                  Add Your First Product
                </Link>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
} 