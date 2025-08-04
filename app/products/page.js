'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState, Suspense } from 'react';
import { useCart } from '@/lib/store/cart';
import { useUser } from '@/components/auth/UserContext';
import { useRouter, useSearchParams } from 'next/navigation';
import axios from 'axios';

function ProductsPageContent() {
  const { addToCart } = useCart();
  const { user } = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loadingButtons, setLoadingButtons] = useState({});

  // Helper function to get active images (filter out deleted ones)
  const getActiveImages = (product) => {
    return product.images?.filter(img => !img.isDeleted) || [];
  };

  // Helper function to render Add to Cart button with loading state
  const renderAddToCartButton = (product) => (
    <button 
      onClick={() => handleAddToCart(product)}
      disabled={loadingButtons[product._id]}
      className={`flex-1 py-2 px-3 sm:px-4 rounded-md transition text-sm sm:text-base ${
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
  );

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        // Fetch all products
        const response = await axios.get('/api/products');
        setProducts(response.data);
        setFilteredProducts(response.data);
      } catch (error) {
        console.error('Error fetching products:', error);
        setProducts([]);
        setFilteredProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Handle URL parameters for category and search
  useEffect(() => {
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    
    setSelectedCategory(category || '');
    setSearchTerm(search || '');
  }, [searchParams]);

  // Filter products based on search term and category
  useEffect(() => {
    let filtered = products;
    
    // Filter by category if selected
    if (selectedCategory) {
      filtered = filtered.filter(product => product.category === selectedCategory);
    }
    
    // Filter by search term
    if (searchTerm.trim() !== '') {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    setFilteredProducts(filtered);
  }, [searchTerm, selectedCategory, products]);

  // Check if product requires size or color selection
  const requiresSelection = (product) => {
    return (product.sizes && product.sizes.length > 0) || 
           (product.colors && product.colors.length > 0);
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
        images: product.images || [{ url: product.image || '/images/placeholder.jpg' }]
      });
    }
  };

  const handleViewDetails = (product) => {
    if (!user) {
      setSelectedProduct(product);
      setShowAuthPrompt(true);
    } else {
      // User is logged in, proceed to product details
      window.location.href = `/main/products/${product._id}`;
    }
  };

  const closeAuthPrompt = () => {
    setShowAuthPrompt(false);
    setSelectedProduct(null);
  };

  // Filter products by category and limit to 3 per category (only when no category is selected)
  const menProducts = selectedCategory ? [] : filteredProducts.filter(product => product.category === "men").slice(0, 3);
  const womenProducts = selectedCategory ? [] : filteredProducts.filter(product => product.category === "women").slice(0, 3);
  const phoneProducts = selectedCategory ? [] : filteredProducts.filter(product => product.category === "accessories").slice(0, 3);

  // Get total counts for each category
  const totalMenProducts = filteredProducts.filter(product => product.category === "men").length;
  const totalWomenProducts = filteredProducts.filter(product => product.category === "women").length;
  const totalAccessoriesProducts = filteredProducts.filter(product => product.category === "accessories").length;

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Authentication Prompt Modal */}
      {showAuthPrompt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-xl my-8">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Sign In Required</h3>
              <p className="text-gray-600 mb-4">
                To view detailed product information and make purchases, please sign in to your account or create a free account.
              </p>
              
              {selectedProduct && (
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                      <Image
                        src={selectedProduct.images?.[0]?.url || selectedProduct.image || '/denim-jacket.jpg'}
                        alt={selectedProduct.name}
                        width={48}
                        height={48}
                        className="object-contain w-full h-full p-2"
                      />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{selectedProduct.name}</p>
                      <p className="text-gray-500 text-sm">KSh {selectedProduct.price.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  href={`/login?from=${encodeURIComponent(`/main/products/${selectedProduct?._id}`)}`}
                  className="flex-1 bg-black text-white py-3 px-4 rounded-xl font-medium hover:bg-gray-800 transition text-center"
                  onClick={closeAuthPrompt}
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="flex-1 border border-black text-black py-3 px-4 rounded-xl font-medium hover:bg-black hover:text-white transition text-center"
                  onClick={closeAuthPrompt}
                >
                  Sign Up Free
                </Link>
              </div>
              
              <button
                onClick={closeAuthPrompt}
                className="mt-4 text-gray-500 hover:text-gray-700 text-sm"
              >
                Maybe later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-center mb-3 sm:mb-4">Our Products</h1>
          <p className="text-gray-600 text-center max-w-2xl mx-auto text-sm sm:text-base px-4 mb-6">
            Discover our curated collection of premium fashion items, accessories, and technology. 
            From stylish clothing to luxury bags and the latest phones.
          </p>
          
          {/* Search Bar */}
          <div className="max-w-md mx-auto">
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
            <div className="mt-2 text-sm text-gray-600 text-center">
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
        </div>
      </div>

      {/* Show category sections or all products based on selection */}
      {!selectedCategory ? (
        <>
          {/* Men's Section */}
          <section className="py-8 sm:py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-6 sm:mb-8">
                <h2 className="text-xl sm:text-2xl font-bold mb-2">Men's Collection</h2>
                <p className="text-gray-600 text-sm sm:text-base">Stylish and comfortable clothing for the modern man</p>
              </div>
              
              {loading ? (
                <div className="text-center py-8">
                  <p>Loading products...</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
                    {menProducts.map(product => (
                      <div key={product._id} className="group bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300">
                        <div className="relative h-48 sm:h-64 bg-gray-100 flex items-center justify-center">
                          <Image
                            src={getActiveImages(product)[0]?.url || product.image || '/denim-jacket.jpg'}
                            alt={product.name}
                            width={300}
                            height={300}
                            className="object-contain w-full h-full p-4 group-hover:scale-105 transition-transform duration-300"
                            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                            onError={(e) => {
                              e.target.src = '/denim-jacket.jpg';
                            }}
                          />
                        </div>
                        <div className="p-4 sm:p-6">
                          <h3 className="font-semibold text-base sm:text-lg mb-2">{product.name}</h3>
                          <p className="text-gray-600 mb-3 sm:mb-4 text-sm sm:text-base">KSh {product.price.toLocaleString()}</p>
                          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                            <button 
                              onClick={() => handleAddToCart(product)}
                              className="flex-1 bg-black text-white py-2 px-3 sm:px-4 rounded-md hover:bg-gray-800 transition text-sm sm:text-base"
                            >
                              {requiresSelection(product) ? 'Select Options' : 'Add to Cart'}
                            </button>
                            <button 
                              onClick={() => handleViewDetails(product)}
                              className="flex-1 border border-black text-black py-2 px-3 sm:px-4 rounded-md hover:bg-black hover:text-white transition text-sm sm:text-base"
                            >
                              View Details
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* See More Button for Men's Collection */}
                  {totalMenProducts > 3 && (
                    <div className="text-center mt-8">
                      <Link
                        href={`/products?category=men&search=${encodeURIComponent(searchTerm)}`}
                        className="inline-flex items-center gap-2 bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition-colors duration-200 font-medium"
                      >
                        See All Men's Products ({totalMenProducts})
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>

          {/* Women's Section */}
          <section className="relative py-8 sm:py-12 rounded-lg overflow-hidden">
            {/* Background image, mobile friendly */}
            <div
              aria-hidden="true"
              className="absolute inset-0 w-full h-full z-0 rounded-lg"
            >
              <Image
                src="/women-clothing1.jpg"
                alt="Women's Collection Background"
                fill
                priority
                className="object-cover object-center w-full h-full opacity-30 sm:opacity-40 pointer-events-none select-none rounded-lg"
                sizes="100vw"
              />
            </div>
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-6 sm:mb-8">
                <h2 className="text-xl sm:text-2xl font-bold mb-2">Women's Collection</h2>
                <p className="text-gray-700 text-sm sm:text-base">Elegant and stylish items for the confident woman</p>
              </div>
              {loading ? (
                <div className="text-center py-8">
                  <p>Loading products...</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
                    {womenProducts.map(product => (
                      <div key={product._id} className="group bg-white bg-opacity-90 rounded-lg overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300 backdrop-blur-sm">
                        <div className="relative h-48 sm:h-64 bg-white flex items-center justify-center">
                          <Image
                            src={getActiveImages(product)[0]?.url || product.image || '/denim-jacket.jpg'}
                            alt={product.name}
                            width={300}
                            height={300}
                            className="object-contain w-full h-full p-4 group-hover:scale-105 transition-transform duration-300"
                            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                            onError={(e) => {
                              e.target.src = '/denim-jacket.jpg';
                            }}
                          />
                        </div>
                        <div className="p-4 sm:p-6">
                          <h3 className="font-semibold text-base sm:text-lg mb-2">{product.name}</h3>
                          <p className="text-gray-600 mb-3 sm:mb-4 text-sm sm:text-base">KSh {product.price.toLocaleString()}</p>
                          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                            <button 
                              onClick={() => handleAddToCart(product)}
                              className="flex-1 bg-black text-white py-2 px-3 sm:px-4 rounded-md hover:bg-gray-800 transition text-sm sm:text-base"
                            >
                              {requiresSelection(product) ? 'Select Options' : 'Add to Cart'}
                            </button>
                            <button 
                              onClick={() => handleViewDetails(product)}
                              className="flex-1 border border-black text-black py-2 px-3 sm:px-4 rounded-md hover:bg-black hover:text-white transition text-sm sm:text-base"
                            >
                              View Details
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* See More Button for Women's Collection */}
                  {totalWomenProducts > 3 && (
                    <div className="text-center mt-8">
                      <Link
                        href={`/products?category=women&search=${encodeURIComponent(searchTerm)}`}
                        className="inline-flex items-center gap-2 bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition-colors duration-200 font-medium"
                      >
                        See All Women's Products ({totalWomenProducts})
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>

          {/* Accessories Section */}
          <section className="py-8 sm:py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-6 sm:mb-8">
                <h2 className="text-xl sm:text-2xl font-bold mb-2">Accessories & Technology</h2>
                <p className="text-gray-600 text-sm sm:text-base">Premium accessories and cutting-edge technology</p>
              </div>
              
              {loading ? (
                <div className="text-center py-8">
                  <p>Loading products...</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
                    {phoneProducts.map(product => (
                      <div key={product._id} className="group bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300">
                        <div className="relative h-48 sm:h-64 bg-gray-100 flex items-center justify-center">
                          <Image
                            src={getActiveImages(product)[0]?.url || product.image || '/denim-jacket.jpg'}
                            alt={product.name}
                            width={300}
                            height={300}
                            className="object-contain w-full h-full p-4 group-hover:scale-105 transition-transform duration-300"
                            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                            onError={(e) => {
                              e.target.src = '/denim-jacket.jpg';
                            }}
                          />
                        </div>
                        <div className="p-4 sm:p-6">
                          <h3 className="font-semibold text-base sm:text-lg mb-2">{product.name}</h3>
                          <p className="text-gray-600 mb-3 sm:mb-4 text-sm sm:text-base">KSh {product.price.toLocaleString()}</p>
                          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                            <button 
                              onClick={() => handleAddToCart(product)}
                              className="flex-1 bg-black text-white py-2 px-3 sm:px-4 rounded-md hover:bg-gray-800 transition text-sm sm:text-base"
                            >
                              {requiresSelection(product) ? 'Select Options' : 'Add to Cart'}
                            </button>
                            <button 
                              onClick={() => handleViewDetails(product)}
                              className="flex-1 border border-black text-black py-2 px-3 sm:px-4 rounded-md hover:bg-black hover:text-white transition text-sm sm:text-base"
                            >
                              View Details
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* See More Button for Accessories Collection */}
                  {totalAccessoriesProducts > 3 && (
                    <div className="text-center mt-8">
                      <Link
                        href={`/products?category=accessories&search=${encodeURIComponent(searchTerm)}`}
                        className="inline-flex items-center gap-2 bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition-colors duration-200 font-medium"
                      >
                        See All Accessories ({totalAccessoriesProducts})
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>
        </>
      ) : (
        /* Show all products for selected category */
        <section className="py-8 sm:py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-6 sm:mb-8">
              <div className="flex items-center justify-center gap-4 mb-4">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors font-medium"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back to All Products
                </Link>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold mb-2">
                {selectedCategory === 'men' && "Men's Collection"}
                {selectedCategory === 'women' && "Women's Collection"}
                {selectedCategory === 'accessories' && "Accessories & Technology"}
              </h2>
              <p className="text-gray-600 text-sm sm:text-base">
                {selectedCategory === 'men' && "Stylish and comfortable clothing for the modern man"}
                {selectedCategory === 'women' && "Elegant and stylish items for the confident woman"}
                {selectedCategory === 'accessories' && "Premium accessories and cutting-edge technology"}
              </p>
            </div>
            
            {loading ? (
              <div className="text-center py-8">
                <p>Loading products...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
                {filteredProducts.map(product => (
                  <div key={product._id} className="group bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300">
                    <div className="relative h-48 sm:h-64 bg-gray-100 flex items-center justify-center">
                      <Image
                        src={getActiveImages(product)[0]?.url || product.image || '/denim-jacket.jpg'}
                        alt={product.name}
                        width={300}
                        height={300}
                        className="object-contain w-full h-full p-4 group-hover:scale-105 transition-transform duration-300"
                        sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                        onError={(e) => {
                          e.target.src = '/denim-jacket.jpg';
                        }}
                      />
                    </div>
                    <div className="p-4 sm:p-6">
                      <h3 className="font-semibold text-base sm:text-lg mb-2">{product.name}</h3>
                      <p className="text-gray-600 mb-3 sm:mb-4 text-sm sm:text-base">KSh {product.price.toLocaleString()}</p>
                      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                        <button 
                          onClick={() => handleAddToCart(product)}
                          className="flex-1 bg-black text-white py-2 px-3 sm:px-4 rounded-md hover:bg-gray-800 transition text-sm sm:text-base"
                        >
                          {requiresSelection(product) ? 'Select Options' : 'Add to Cart'}
                        </button>
                        <button 
                          onClick={() => handleViewDetails(product)}
                          className="flex-1 border border-black text-black py-2 px-3 sm:px-4 rounded-md hover:bg-black hover:text-white transition text-sm sm:text-base"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {/* Bottom Back to All Products Button */}
            <div className="text-center mt-8 sm:mt-12">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 bg-gray-800 text-white px-6 py-3 rounded-lg hover:bg-black transition-colors font-medium"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to All Products
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Call to Action */}
      <section className="py-8 sm:py-12 bg-gray-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Can't Find What You're Looking For?</h2>
          <p className="text-gray-300 mb-4 sm:mb-6 text-sm sm:text-base">
            Our collection is constantly growing. Contact us for custom orders or special requests.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            <Link 
              href="/contact" 
              className="bg-white text-black px-4 sm:px-6 py-2 sm:py-3 rounded-md font-semibold hover:bg-gray-200 transition text-sm sm:text-base"
            >
              Contact Us
            </Link>
            <Link 
              href="/" 
              className="border border-white text-white px-4 sm:px-6 py-2 sm:py-3 rounded-md font-semibold hover:bg-white hover:text-black transition text-sm sm:text-base"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ProductsPageContent />
    </Suspense>
  );
} 