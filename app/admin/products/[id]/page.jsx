'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

export default function AdminProductDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchProduct();
  }, [params.id]);

  const fetchProduct = async () => {
    try {
      const response = await fetch(`/api/admin/products/${params.id}`);
      if (!response.ok) throw new Error('Failed to fetch product');
      
      const productData = await response.json();
      setProduct(productData);
      setFormData({
        name: productData.name || '',
        description: productData.description || '',
        price: productData.price || '',
        discountPrice: productData.discountPrice || '',
        category: productData.category || 'men',
        stock: productData.stock || '',
        sizes: productData.sizes || [],
        colors: productData.colors || [],
        tags: productData.tags || [],
        isFeatured: productData.isFeatured || false,
        isNewArrival: productData.isNewArrival || false
      });
    } catch (error) {
      setError('Failed to fetch product');
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError('');

    try {
      const response = await fetch(`/api/admin/products/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update product');
      }

      const updatedProduct = await response.json();
      setProduct(updatedProduct);
      setIsEditing(false);
    } catch (error) {
      setError(error.message);
      console.error('Error updating product:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async () => {
    try {
      const response = await fetch(`/api/admin/products/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isDeleted: !product.isDeleted
        })
      });
      
      if (!response.ok) throw new Error('Failed to update product status');
      
      const updatedProduct = await response.json();
      setProduct(updatedProduct);
    } catch (error) {
      setError('Failed to update product status');
      console.error('Error:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-red-600">Product not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 gap-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black flex items-center justify-center">
                <span className="text-white text-lg sm:text-xl font-bold">F</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold">Product Details</h1>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 w-full sm:w-auto">
              <Link href="/admin/products" className="text-blue-600 hover:text-blue-800 text-sm sm:text-base">
                ← Back to Products
              </Link>
              <Link 
                href={`/admin/products/${product._id}/edit`}
                className="bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition text-sm sm:text-base text-center"
              >
                Edit Product
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-2xl border border-red-200">
            {error}
          </div>
        )}

        <div className="bg-white rounded-3xl shadow-lg border-2 border-gray-200 p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12">
            {/* Product Images */}
            <div className="space-y-6">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-lg sm:text-xl font-semibold mb-4">Product Images</h2>
                {product.images && product.images.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {product.images.filter(img => !img.isDeleted).map((image, index) => (
                      <div key={index} className="relative">
                        <Image
                          src={image.url}
                          alt={`${product.name} - Image ${index + 1}`}
                          width={400}
                          height={400}
                          className="w-full h-48 sm:h-64 object-cover rounded-xl shadow-sm"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-gray-100 h-48 sm:h-64 rounded-xl flex items-center justify-center">
                    <p className="text-gray-500">No images available</p>
                  </div>
                )}
              </div>
            </div>

            {/* Product Information */}
            <div className="space-y-6">
              {/* Status Badge */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-lg sm:text-xl font-semibold mb-4">Status</h2>
                <div className="flex flex-wrap gap-2">
                  {product.isDeleted && (
                    <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
                      Deleted
                    </span>
                  )}
                  {product.isFeatured && (
                    <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
                      Featured
                    </span>
                  )}
                  {product.isNewArrival && (
                    <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                      New Arrival
                    </span>
                  )}
                </div>
              </div>

              {/* Basic Information */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-lg sm:text-xl font-semibold mb-4">Basic Information</h2>
                
                {isEditing ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Product Name</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all duration-200"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        rows="4"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all duration-200"
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Price (KSh)</label>
                        <input
                          type="number"
                          name="price"
                          value={formData.price}
                          onChange={handleInputChange}
                          min="0"
                          step="0.01"
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all duration-200"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Discount Price (KSh)</label>
                        <input
                          type="number"
                          name="discountPrice"
                          value={formData.discountPrice}
                          onChange={handleInputChange}
                          min="0"
                          step="0.01"
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all duration-200"
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                        <select
                          name="category"
                          value={formData.category}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all duration-200"
                        >
                          <option value="men">Men</option>
                          <option value="women">Women</option>
                          <option value="kids">Kids</option>
                          <option value="accessories">Accessories</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Stock</label>
                        <input
                          type="number"
                          name="stock"
                          value={formData.stock}
                          onChange={handleInputChange}
                          min="0"
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all duration-200"
                        />
                      </div>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-4">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          name="isFeatured"
                          checked={formData.isFeatured}
                          onChange={handleInputChange}
                          className="mr-2"
                        />
                        <span className="text-sm text-gray-700">Featured Product</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          name="isNewArrival"
                          checked={formData.isNewArrival}
                          onChange={handleInputChange}
                          className="mr-2"
                        />
                        <span className="text-sm text-gray-700">New Arrival</span>
                      </label>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="bg-black text-white px-6 py-3 rounded-xl hover:bg-gray-800 transition-all duration-200 disabled:opacity-50 font-medium"
                      >
                        {isSaving ? 'Saving...' : 'Save Changes'}
                      </button>
                      <button
                        onClick={() => setIsEditing(false)}
                        className="bg-gray-200 text-gray-800 px-6 py-3 rounded-xl hover:bg-gray-300 transition-all duration-200 font-medium"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl sm:text-2xl font-semibold">{product.name}</h3>
                      <p className="text-gray-600 mt-2 leading-relaxed">{product.description || 'No description available'}</p>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <span className="text-sm text-gray-500">Price</span>
                        <p className="text-lg sm:text-xl font-semibold">KSh {product.price?.toLocaleString()}</p>
                      </div>
                      {product.discountPrice && (
                        <div>
                          <span className="text-sm text-gray-500">Discount Price</span>
                          <p className="text-lg sm:text-xl font-semibold text-green-600">KSh {product.discountPrice?.toLocaleString()}</p>
                        </div>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <span className="text-sm text-gray-500">Category</span>
                        <p className="font-medium capitalize">{product.category}</p>
                      </div>
                      <div>
                        <span className="text-sm text-gray-500">Stock</span>
                        <p className="font-medium">{product.stock || 0} units</p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => setIsEditing(true)}
                      className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-all duration-200 font-medium"
                    >
                      Edit Information
                    </button>
                  </div>
                )}
              </div>

              {/* Sizes and Colors */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-lg sm:text-xl font-semibold mb-4">Variants</h2>
                
                {/* Sizes */}
                {product.sizes && product.sizes.length > 0 && (
                  <div className="mb-4">
                    <h3 className="text-sm font-medium text-gray-700 mb-3">Available Sizes</h3>
                    <div className="flex flex-wrap gap-2">
                      {product.sizes.map((size, index) => (
                        <span key={index} className="bg-gray-100 px-3 py-2 rounded-xl text-sm font-medium">
                          {size.size} (Stock: {size.stock})
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Colors */}
                {product.colors && product.colors.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-3">Available Colors</h3>
                    <div className="flex flex-wrap gap-2">
                      {product.colors.map((color, index) => (
                        <span key={index} className="bg-gray-100 px-3 py-2 rounded-xl text-sm font-medium">
                          {color}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {(!product.sizes || product.sizes.length === 0) && 
                 (!product.colors || product.colors.length === 0) && (
                  <p className="text-gray-500 text-sm">No variants configured</p>
                )}
              </div>

              {/* Product Actions */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-lg sm:text-xl font-semibold mb-4">Actions</h2>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={handleToggleStatus}
                    className={`px-6 py-3 rounded-xl transition-all duration-200 font-medium ${
                      product.isDeleted 
                        ? 'bg-green-600 text-white hover:bg-green-700 hover:shadow-lg' 
                        : 'bg-red-600 text-white hover:bg-red-700 hover:shadow-lg'
                    }`}
                  >
                    {product.isDeleted ? 'Restore Product' : 'Delete Product'}
                  </button>
                  <Link
                    href={`/admin/products/${product._id}/edit`}
                    className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-all duration-200 font-medium text-center"
                  >
                    Full Edit
                  </Link>
                </div>
              </div>

              {/* Product Metadata */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-lg sm:text-xl font-semibold mb-4">Product Details</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-2">
                    <span className="text-gray-500">Product ID</span>
                    <p className="font-mono text-xs break-all bg-gray-50 p-2 rounded-lg">{product._id}</p>
                  </div>
                  <div className="space-y-2">
                    <span className="text-gray-500">Created</span>
                    <p className="font-medium">{new Date(product.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="space-y-2">
                    <span className="text-gray-500">Last Updated</span>
                    <p className="font-medium">{new Date(product.updatedAt).toLocaleDateString()}</p>
                  </div>
                  <div className="space-y-2">
                    <span className="text-gray-500">Status</span>
                    <p className={`font-medium ${product.isDeleted ? 'text-red-600' : 'text-green-600'}`}>
                      {product.isDeleted ? 'Deleted' : 'Active'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
} 