import { connectDB } from '@/lib/utils/utils';
import Product from '@/lib/models/Product';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    await connectDB();

    // Clear existing products first to ensure fresh data
    await Product.deleteMany({});
    console.log('Cleared existing products');

    // Sample products for fashion-ecommerce database
    const sampleProducts = [
      {
        name: "Premium Denim Jacket",
        description: "High-quality denim jacket with modern styling and comfortable fit. Perfect for casual and semi-formal occasions.",
        price: 5999,
        category: "men",
        stock: 50,
        images: [{ 
          url: "/denim-jacket.jpg",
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
        category: "men",
        stock: 30,
        images: [{ 
          url: "/sneakers.jpg",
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
          url: "/air-force.jpg",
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
        name: "Tesla Phone",
        description: "Revolutionary smartphone with cutting-edge technology and innovative features. The future of mobile communication.",
        price: 120000,
        category: "accessories",
        stock: 5,
        images: [{ 
          url: "/tesla.jpg",
          publicId: "tesla-phone-1"
        }],
        sizes: [],
        colors: ["Space Gray", "Silver", "Black"],
        tags: ["smartphone", "tesla", "premium", "tech", "innovation"],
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
          url: "/women-clothing3.jpg",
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
        name: "Luxury Designer Bag",
        description: "Premium designer bag with exquisite craftsmanship and elegant design. Perfect for the sophisticated woman.",
        price: 45000,
        category: "women",
        stock: 15,
        images: [{ 
          url: "/women-bags1.jpg",
          publicId: "luxury-bag-1"
        }],
        sizes: [],
        colors: ["Brown", "Black", "Tan"],
        tags: ["bag", "luxury", "designer", "premium"],
        isFeatured: true,
        isNewArrival: true
      },
      {
        name: "Elegant Fashion Outfit",
        description: "Stylish and trendy fashion outfit perfect for any occasion. Features modern design and premium materials.",
        price: 15999,
        category: "women",
        stock: 25,
        images: [{ 
          url: "/women-clothing4.jpg",
          publicId: "fashion-outfit-1"
        }],
        sizes: [
          { size: "XS", stock: 5 },
          { size: "S", stock: 8 },
          { size: "M", stock: 7 },
          { size: "L", stock: 3 },
          { size: "XL", stock: 2 }
        ],
        colors: ["Black", "Navy", "Red"],
        tags: ["outfit", "fashion", "trendy", "premium"],
        isFeatured: true,
        isNewArrival: false
      },
      {
        name: "Samsung Galaxy S24",
        description: "Latest Samsung smartphone with advanced features, stunning display, and powerful performance. The ultimate mobile experience.",
        price: 89999,
        category: "accessories",
        stock: 10,
        images: [{ 
          url: "/samsung-s24.jpg",
          publicId: "samsung-s24-1"
        }],
        sizes: [],
        colors: ["Phantom Black", "Marble Gray", "Cobalt Violet"],
        tags: ["smartphone", "samsung", "galaxy", "premium", "tech"],
        isFeatured: true,
        isNewArrival: true
      },
      {
        name: "iPhone 16",
        description: "Latest iPhone with advanced features, stunning camera system, and powerful performance. The ultimate Apple experience.",
        price: 95000,
        category: "accessories",
        stock: 8,
        images: [{ 
          url: "/iphone-16.jpg",
          publicId: "iphone-16-1"
        }],
        sizes: [],
        colors: ["Midnight", "Starlight", "Blue"],
        tags: ["smartphone", "iphone", "apple", "premium", "tech"],
        isFeatured: true,
        isNewArrival: true
      }
    ];

    const createdProducts = await Product.insertMany(sampleProducts);

    return NextResponse.json({ 
      message: 'Products seeded successfully in fashion-ecommerce database',
      products: createdProducts,
      count: createdProducts.length
    });

  } catch (error) {
    console.error('Error seeding products:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
} 