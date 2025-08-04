'use client';
import Link from 'next/link'
import Image from 'next/image'
import { useCart } from '@/lib/store/cart';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export default function Home() {
  const { addToCart } = useCart();
  const router = useRouter();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingButtons, setLoadingButtons] = useState({});

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        // Fetch featured products
        const response = await axios.get('/api/products?featured=true&limit=4');
        setFeaturedProducts(response.data);
        setFilteredProducts(response.data);
      } catch (error) {
        console.error('Error fetching products:', error);
        // Fallback to empty array
        setFeaturedProducts([]);
        setFilteredProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Filter products based on search term
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredProducts(featuredProducts);
    } else {
      const filtered = featuredProducts.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredProducts(filtered);
    }
  }, [searchTerm, featuredProducts]);

  // Check if product requires size or color selection
  const requiresSelection = (product) => {
    return (product.sizes && product.sizes.length > 0) || 
           (product.colors && product.colors.length > 0);
  };

  // Helper function to get active images (filter out deleted ones)
  const getActiveImages = (product) => {
    return product.images?.filter(img => !img.isDeleted) || [];
  };

  const handleAddToCart = async (product) => {
    if (requiresSelection(product)) {
      // Show loading state for this specific product
      setLoadingButtons(prev => ({ ...prev, [product._id]: true }));
      // Redirect to product details page for size/color selection
      router.push(`/main/products/${product._id}`);
    } else {
      // Add directly to cart if no size/color options
      addToCart({
        _id: product._id,
        name: product.name,
        price: product.price,
        discountPrice: product.discountPrice,
        images: product.images || [{ url: product.image || '/images/placeholder.jpg' }]
      });
    }
  };

  return (
    <main className="min-h-screen">
      {/* Hero Section with Banner */}
      <section className="relative w-full h-[180px] sm:h-[220px] mb-8 sm:mb-12 flex items-center justify-center mt-4 sm:mt-8">
        <img
          src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80"
          alt="Fashion Hero Banner"
          className="w-full h-full object-cover rounded-lg"
        />
        <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center rounded-lg px-4">
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-white mb-2 sm:mb-4 drop-shadow-lg text-center">Welcome to Fashion Store</h1>
          <p className="text-sm sm:text-lg md:text-2xl text-white mb-4 sm:mb-6 drop-shadow text-center">Discover the latest trends and exclusive deals</p>
          <Link 
            href="/products"
            className="inline-block bg-white text-black font-semibold px-6 sm:px-8 py-2 sm:py-3 rounded-md hover:bg-gray-200 transition shadow-lg text-sm sm:text-base"
          >
            Shop the Collection
          </Link>
        </div>
      </section>

      {/* Hero Section */}
      <section className="relative h-64 sm:h-96 w-full mb-8 sm:mb-12 flex items-center justify-center overflow-hidden rounded-lg">
        {/* Background image */}
        <div
          aria-hidden="true"
          className="absolute inset-0 w-full h-full z-0 rounded-lg"
        >
          <Image
            src="/banner1.4.jpg"
            alt="New Collection Background"
            fill
            priority
            className="object-cover object-center w-full h-full rounded-lg"
            sizes="100vw"
          />
        </div>
        {/* Overlay for better text readability */}
        <div className="absolute inset-0 bg-black bg-opacity-40 z-10 rounded-lg"></div>
        <div className="relative text-center p-4 z-20">
          <h1 className="text-2xl sm:text-4xl font-bold mb-2 sm:mb-4 text-white">New Collection</h1>
          <p className="text-lg sm:text-xl mb-4 sm:mb-6 text-white">Discover our latest fashion trends</p>
          <Link 
            href="/products"
            className="inline-block bg-white text-black px-4 sm:px-6 py-2 sm:py-3 rounded-md hover:bg-gray-200 transition text-sm sm:text-base font-semibold"
          >
            Shop Now
          </Link>
        </div>
      </section>

      {/* Products Section with Fixed Image Sizing */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12 sm:mb-16">
        <h2 className="text-xl sm:text-2xl font-bold mb-6 sm:mb-8 text-center">Featured Products</h2>
        
        {/* Search Bar */}
        <div className="max-w-md mx-auto mb-8">
          <div className="relative">
            <input
              type="text"
              placeholder="Search featured products..."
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
          <div className="mt-2 text-sm text-gray-600 text-center">
            {searchTerm ? (
              <span>
                Showing {filteredProducts.length} of {featuredProducts.length} featured products
                {filteredProducts.length !== featuredProducts.length && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="ml-2 text-blue-600 hover:text-blue-800 underline"
                  >
                    Clear search
                  </button>
                )}
              </span>
            ) : (
              <span>Featured products: {featuredProducts.length}</span>
            )}
          </div>
        </div>
        {loading ? (
          <div className="text-center py-8">
            <p>Loading products...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8">
            {filteredProducts.map(product => (
            <div key={product._id} className="group border rounded-lg overflow-hidden hover:shadow-2xl hover:scale-105 transition-transform duration-300 bg-white">
              {/* Image Container with Fixed Dimensions */}
              <div className="product-image-container bg-gray-50 flex items-center justify-center h-48 sm:h-64">
                                         <Image
                           src={getActiveImages(product)[0]?.url || product.image || '/denim-jacket.jpg'}
                           alt={product.name}
                           width={300}
                           height={300}
                           className="object-contain p-4 w-full h-full"
                           sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 25vw"
                           priority
                           onError={(e) => {
                             e.target.src = '/denim-jacket.jpg';
                           }}
                         />
              </div>
              <div className="p-3 sm:p-4">
                <h3 className="font-medium text-base sm:text-lg">{product.name}</h3>
                <p className="text-gray-600 mt-1 text-sm sm:text-base">KSh {product.price.toLocaleString()}</p>
                <button 
                  onClick={() => handleAddToCart(product)}
                  disabled={loadingButtons[product._id]}
                  className={`mt-2 sm:mt-3 w-full py-2 rounded-md transition text-sm sm:text-base ${
                    loadingButtons[product._id]
                      ? 'bg-gray-400 text-white cursor-not-allowed'
                      : 'bg-black text-white hover:bg-gray-800'
                  }`}
                >
                  {loadingButtons[product._id] ? (
                    <div className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Loading...
                    </div>
                  ) : (
                    requiresSelection(product) ? 'Select Options' : 'Add to Cart'
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
        )}
        <div className="flex justify-center mt-6 sm:mt-8">
          <Link href="/products" className="bg-black text-white px-6 sm:px-8 py-2 sm:py-3 rounded-md font-semibold hover:bg-gray-800 transition shadow text-sm sm:text-base">
            See All Products
          </Link>
        </div>
      </section>

      {/* Additional Content Section */}
      <section className="bg-gray-50 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 sm:mb-8 text-center">Why Choose Us</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {[
              {title: "Free Shipping", desc: "On orders over KSh 5000", icon: "🚚"},
              {title: "Easy Returns", desc: "30-day return policy", icon: "🔄"},
              {title: "Secure Payment", desc: "100% secure checkout", icon: "🔒"}
            ].map((item, index) => (
              <div key={index} className="text-center p-4 sm:p-6 bg-white rounded-lg shadow-sm flex flex-col items-center">
                <span className="text-3xl sm:text-4xl mb-2 sm:mb-3">{item.icon}</span>
                <h3 className="font-bold text-base sm:text-lg mb-1 sm:mb-2">{item.title}</h3>
                <p className="text-gray-600 text-sm sm:text-base">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="bg-white py-8 sm:py-12">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 sm:mb-8 text-center">What Our Customers Say</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {[
              {name: "Amina K.", text: "Absolutely love the quality and fast delivery!"},
              {name: "Brian M.", text: "Great customer service and trendy styles."},
              {name: "Linet O.", text: "My go-to store for all my fashion needs!"}
            ].map((testimonial, idx) => (
              <div key={idx} className="bg-gray-50 p-4 sm:p-6 rounded-lg shadow text-center">
                <p className="italic mb-3 sm:mb-4 text-sm sm:text-base">"{testimonial.text}"</p>
                <span className="font-semibold text-gray-700 text-sm sm:text-base">- {testimonial.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}