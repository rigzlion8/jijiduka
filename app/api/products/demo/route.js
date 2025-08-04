import { connectDB } from '@/lib/utils/utils';
import Product from '@/lib/models/Product';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    await connectDB();

    // Check if demo products already exist
    const existingProducts = await Product.find({ name: { $in: [
      "Premium Denim Jacket",
      "Classic White Sneakers", 
      "Nike Air Force 1",
      "Samsung Galaxy S24",
      "Elegant Black Dress",
      "Kids Comfortable Hoodie"
    ]}});

    if (existingProducts.length > 0) {
      return NextResponse.json({ 
        message: 'Demo products already exist in database',
        count: existingProducts.length,
        products: existingProducts
      });
    }

    // Create demo products
    const demoProducts = [
      {
        name: "Premium Denim Jacket",
        description: "High-quality denim jacket with modern styling and comfortable fit. Perfect for casual and semi-formal occasions.",
        price: 5999,
        discountPrice: 1000,
        category: "men",
        stock: 50,
        images: [{ 
          url: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500&h=600&fit=crop",
          publicId: "denim-jacket-1"
        }],
        sizes: [
          { size: "S", stock: 10 },
          { size: "M", stock: 15 },
          { size: "L", stock: 15 },
          { size: "XL", stock: 10 }
        ],
        colors: ["Blue", "Black"],
        tags: ["denim", "jacket", "casual", "premium"],
        isFeatured: true,
        isNewArrival: false
      },
      {
        name: "Classic White Sneakers",
        description: "Comfortable and stylish white sneakers perfect for everyday wear. Made with premium materials for durability.",
        price: 4599,
        discountPrice: 500,
        category: "men",
        stock: 30,
        images: [{ 
          url: "https://images.unsplash.com/photo-1549298916-b41d114d2c36?w=500&h=600&fit=crop",
          publicId: "sneakers-1"
        }],
        sizes: [
          { size: "7", stock: 5 },
          { size: "8", stock: 8 },
          { size: "9", stock: 10 },
          { size: "10", stock: 7 }
        ],
        colors: ["White", "Black"],
        tags: ["sneakers", "casual", "comfortable", "white"],
        isFeatured: true,
        isNewArrival: false
      },
      {
        name: "Nike Air Force 1",
        description: "Iconic Nike Air Force 1 sneakers with classic design and superior comfort. A must-have for sneaker enthusiasts.",
        price: 12999,
        category: "men",
        stock: 25,
        images: [{ 
          url: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=500&h=600&fit=crop",
          publicId: "nike-af1-1"
        }],
        sizes: [
          { size: "7", stock: 3 },
          { size: "8", stock: 5 },
          { size: "9", stock: 8 },
          { size: "10", stock: 6 },
          { size: "11", stock: 3 }
        ],
        colors: ["White", "Black", "Red"],
        tags: ["nike", "air-force-1", "iconic", "premium"],
        isFeatured: true,
        isNewArrival: true
      },
      {
        name: "Samsung Galaxy S24",
        description: "Latest Samsung smartphone with advanced features, stunning display, and powerful performance. The ultimate mobile experience.",
        price: 89999,
        category: "accessories",
        stock: 10,
        images: [{ 
          url: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&h=600&fit=crop",
          publicId: "samsung-s24-1"
        }],
        sizes: [],
        colors: ["Phantom Black", "Marble Gray", "Cobalt Violet"],
        tags: ["smartphone", "samsung", "galaxy", "premium", "tech"],
        isFeatured: true,
        isNewArrival: true
      },
      {
        name: "Elegant Black Dress",
        description: "Sophisticated black dress perfect for formal occasions. Features elegant design and premium fabric for a stunning look.",
        price: 8999,
        category: "women",
        stock: 20,
        images: [{ 
          url: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500&h=600&fit=crop",
          publicId: "black-dress-1"
        }],
        sizes: [
          { size: "XS", stock: 3 },
          { size: "S", stock: 5 },
          { size: "M", stock: 6 },
          { size: "L", stock: 4 },
          { size: "XL", stock: 2 }
        ],
        colors: ["Black", "Navy"],
        tags: ["dress", "formal", "elegant", "black"],
        isFeatured: true,
        isNewArrival: false
      },
      {
        name: "Kids Comfortable Hoodie",
        description: "Soft and comfortable hoodie designed specifically for kids. Made with hypoallergenic materials for sensitive skin.",
        price: 2999,
        category: "kids",
        stock: 40,
        images: [{ 
          url: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=500&h=600&fit=crop",
          publicId: "kids-hoodie-1"
        }],
        sizes: [
          { size: "2T", stock: 8 },
          { size: "3T", stock: 10 },
          { size: "4T", stock: 12 },
          { size: "5T", stock: 10 }
        ],
        colors: ["Gray", "Blue", "Pink"],
        tags: ["kids", "hoodie", "comfortable", "soft"],
        isFeatured: true,
        isNewArrival: false
      }
    ];

    const createdProducts = await Product.insertMany(demoProducts);

    return NextResponse.json({ 
      message: 'Demo products created successfully in fashion-ecommerce database',
      products: createdProducts,
      count: createdProducts.length
    });

  } catch (error) {
    console.error('Error creating demo products:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
} 