'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // COMMENTED OUT AUTHENTICATION CHECK - ALLOWING UNRESTRICTED ACCESS
  // useEffect(() => {
  //   const checkAuth = async () => {
  //     const res = await fetch('/api/auth/verify');
  //     if (!res.ok) {
  //      router.push('/admin/login');
  //     }
  //   };
  //   checkAuth();
  // }, [router]);

  useEffect(() => {
    // Mock user data for unrestricted access
    setUser({
      id: 'mock-admin-id',
      email: 'admin@fashionstore.com',
      role: 'admin',
      name: 'Admin User'
    });
    
    // Fetch real products
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/admin/products');
      if (response.ok) {
        const data = await response.json();
        // Get only the first 4 products for the dashboard
        setProducts(data.slice(0, 4));
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get active images (filter out deleted ones)
  const getActiveImages = (product) => {
    return product.images?.filter(img => !img.isDeleted) || [];
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black flex items-center justify-center">
                <span className="text-white text-lg sm:text-xl font-bold">F</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold">Admin Dashboard</h1>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <span className="text-gray-600 text-sm sm:text-base hidden sm:block">Welcome, {user?.name || 'Admin'}</span>
              <Link href="/" className="text-blue-600 hover:text-blue-800 text-sm sm:text-base">Back to Store</Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Quick Stats */}
          <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border">
            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Quick Stats</h3>
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between">
                <span className="text-sm sm:text-base">Total Orders:</span>
                <span className="font-bold text-sm sm:text-base">24</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm sm:text-base">Total Revenue:</span>
                <span className="font-bold text-sm sm:text-base">KSh 156,750</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm sm:text-base">Products:</span>
                <span className="font-bold text-sm sm:text-base">{products.length}</span>
              </div>
            </div>
          </div>

          {/* Recent Orders */}
          <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border">
            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Recent Orders</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-xs sm:text-sm">
                <span>#ORD-001</span>
                <span className="text-green-600">Completed</span>
              </div>
              <div className="flex justify-between text-xs sm:text-sm">
                <span>#ORD-002</span>
                <span className="text-yellow-600">Pending</span>
              </div>
              <div className="flex justify-between text-xs sm:text-sm">
                <span>#ORD-003</span>
                <span className="text-blue-600">Processing</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border">
            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Quick Actions</h3>
            <div className="space-y-2 sm:space-y-3">
              <Link 
                href="/admin/products/new" 
                className="w-full bg-blue-600 text-white py-2 px-3 sm:px-4 rounded hover:bg-blue-700 transition text-sm sm:text-base block text-center"
              >
                Add New Product
              </Link>
              <Link href="/admin/orders" className="w-full bg-green-600 text-white py-2 px-3 sm:px-4 rounded hover:bg-green-700 transition text-sm sm:text-base block text-center">
                View Orders
              </Link>
              <Link href="/admin/products" className="w-full bg-purple-600 text-white py-2 px-3 sm:px-4 rounded hover:bg-purple-700 transition text-sm sm:text-base block text-center">
                Manage Products
              </Link>
            </div>
          </div>
        </div>

        {/* Products Section */}
        <div className="mt-6 sm:mt-8 bg-white p-4 sm:p-6 rounded-lg shadow-sm border">
          <div className="flex justify-between items-center mb-4 sm:mb-4">
            <h3 className="text-base sm:text-lg font-semibold">Recent Products</h3>
            <Link 
              href="/admin/products" 
              className="text-blue-600 hover:text-blue-800 text-sm sm:text-base"
            >
              View All Products →
            </Link>
          </div>
          
          {loading ? (
            <div className="text-center py-8">
              <div className="text-gray-500">Loading products...</div>
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {products.map((product) => (
                <div key={product._id} className="border rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                  {/* Product Image */}
                  <div className="relative h-32 sm:h-48 bg-gray-100 flex items-center justify-center">
                    {getActiveImages(product).length > 0 ? (
                      <Image
                        src={getActiveImages(product)[0].url}
                        alt={product.name}
                        width={200}
                        height={200}
                        className="object-contain w-full h-full p-2 sm:p-4"
                        sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 25vw"
                      />
                    ) : (
                      <div className="text-gray-400 text-sm">No Image</div>
                    )}
                  </div>
                  
                  {/* Product Info */}
                  <div className="p-3 sm:p-4">
                    <h4 className="font-medium text-xs sm:text-sm mb-1 line-clamp-2">{product.name}</h4>
                    <p className="text-gray-600 text-xs sm:text-sm font-semibold mb-2">
                      KSh {product.price?.toLocaleString()}
                    </p>
                    <div className="flex justify-between items-center mb-2 sm:mb-3">
                      <span className="text-xs text-gray-500">Stock: {product.stock || 0}</span>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        (product.stock || 0) > 10 ? 'bg-green-100 text-green-800' : 
                        (product.stock || 0) > 5 ? 'bg-yellow-100 text-yellow-800' : 
                        'bg-red-100 text-red-800'
                      }`}>
                        {(product.stock || 0) > 10 ? 'In Stock' : (product.stock || 0) > 5 ? 'Low Stock' : 'Out of Stock'}
                      </span>
                    </div>
                    <div className="flex gap-1 sm:gap-2">
                      <Link 
                        href={`/admin/products/${product._id}/edit`}
                        className="flex-1 bg-blue-600 text-white py-1 px-2 sm:px-3 rounded text-xs hover:bg-blue-700 transition text-center"
                      >
                        Edit
                      </Link>
                      <Link 
                        href={`/admin/products/${product._id}`}
                        className="flex-1 bg-gray-600 text-white py-1 px-2 sm:px-3 rounded text-xs hover:bg-gray-700 transition text-center"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">No products found</p>
              <Link 
                href="/admin/products/new" 
                className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition text-sm sm:text-base inline-block"
              >
                Add Your First Product
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}