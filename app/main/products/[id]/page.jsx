import { notFound } from 'next/navigation';
import { connectDB } from '@/lib/utils/utils';
import Product from '@/lib/models/Product';
import ProductDetails from '@/components/products/ProductDetails';
import { Suspense } from 'react';
import AuthCheck from '@/components/auth/AuthCheck';

// Loading component
function ProductDetailsLoading() {
  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Image loading skeleton */}
          <div className="space-y-4">
            <div className="aspect-square w-full overflow-hidden rounded-lg bg-gray-200 animate-pulse"></div>
            <div className="grid grid-cols-4 gap-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="aspect-square rounded-lg bg-gray-200 animate-pulse"></div>
              ))}
            </div>
          </div>
          
          {/* Content loading skeleton */}
          <div className="space-y-6">
            <div>
              <div className="h-8 bg-gray-200 rounded animate-pulse mb-2"></div>
              <div className="h-6 bg-gray-200 rounded animate-pulse w-1/3"></div>
            </div>
            
            <div className="border-t border-gray-200 pt-4">
              <div className="h-8 bg-gray-200 rounded animate-pulse w-1/2"></div>
            </div>
            
            <div className="border-t border-gray-200 pt-4">
              <div className="h-6 bg-gray-200 rounded animate-pulse mb-2"></div>
              <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
            </div>
            
            <div className="border-t border-gray-200 pt-4">
              <div className="h-6 bg-gray-200 rounded animate-pulse mb-3"></div>
              <div className="grid grid-cols-4 gap-2">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-10 bg-gray-200 rounded animate-pulse"></div>
                ))}
              </div>
            </div>
            
            <div className="border-t border-gray-200 pt-4">
              <div className="h-10 bg-gray-200 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

async function getProduct(id) {
  try {
    await connectDB();
    
    // Exclude soft-deleted products for users
    const product = await Product.findOne({ _id: id, isDeleted: { $ne: true } });
    
    if (!product) {
      return notFound();
    }

    return product;
  } catch (error) {
    console.error('Error fetching product:', error);
    return notFound();
  }
}

export default async function ProductPage({ params }) {
  const product = await getProduct(params.id);

  return (
    <AuthCheck>
      <div className="bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-white rounded-3xl shadow-lg border-2 border-gray-200 p-6 sm:p-8">
            <Suspense fallback={<ProductDetailsLoading />}>
              <ProductDetails product={product} />
            </Suspense>
          </div>
        </div>
      </div>
    </AuthCheck>
  );
}