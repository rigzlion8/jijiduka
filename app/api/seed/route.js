import { connectDB } from '@/lib/utils/utils';
import Product from '@/lib/models/Product';
import User from '@/lib/models/User';
import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    await connectDB();
    
    const { type } = await request.json();
    const results = {};

    // Seed Products
    if (!type || type === 'products' || type === 'all') {
      console.log('🌱 Seeding products...');
      
      // Clear existing products first
      await Product.deleteMany({});
      console.log('Cleared existing products');

      // Sample products
      const sampleProducts = [
        {
          name: "Premium Denim Jacket",
          description: "High-quality denim jacket with modern styling. Perfect for casual and semi-formal occasions.",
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
            { size: "L", stock: 12 },
            { size: "XL", stock: 8 },
            { size: "XXL", stock: 5 }
          ],
          colors: ["Blue", "Black", "Gray"],
          tags: ["jacket", "denim", "casual", "men"],
          isFeatured: true,
          isNewArrival: true
        },
        {
          name: "Classic White Sneakers",
          description: "Comfortable and stylish white sneakers perfect for everyday wear. Made with premium materials.",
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
          colors: ["White", "Black", "Gray"],
          tags: ["sneakers", "casual", "comfortable", "men"],
          isFeatured: true,
          isNewArrival: false
        },
        {
          name: "Nike Air Force 1",
          description: "Iconic Nike Air Force 1 sneakers with premium leather construction and classic design.",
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
          colors: ["White", "Black"],
          tags: ["nike", "sneakers", "premium", "men"],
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
          colors: ["Black", "Navy", "Red"],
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
      results.products = {
        message: 'Products seeded successfully',
        count: createdProducts.length
      };
      console.log(`✅ Created ${createdProducts.length} products`);
    }

    // Seed Admin User
    if (!type || type === 'admin' || type === 'all') {
      console.log('👤 Seeding admin user...');
      
      const adminEmail = process.env.ADMIN_EMAIL || 'admin@fashionstore.com';
      const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
      
      // Check if admin user already exists
      const existingAdmin = await User.findOne({ email: adminEmail });
      if (existingAdmin) {
        // Update the password to match the environment variable
        const hashedPassword = await bcrypt.hash(adminPassword, 12);
        await User.findByIdAndUpdate(existingAdmin._id, { password: hashedPassword });
        
        results.admin = {
          message: 'Admin user password updated',
          user: {
            _id: existingAdmin._id,
            email: existingAdmin.email,
            firstName: existingAdmin.firstName,
            lastName: existingAdmin.lastName,
            role: existingAdmin.role
          }
        };
        console.log('ℹ️  Admin user password updated');
      } else {
        // Create admin user
        const hashedPassword = await bcrypt.hash(adminPassword, 12);
        
        const adminUser = await User.create({
          firstName: 'Admin',
          lastName: 'User',
          email: adminEmail,
          password: hashedPassword,
          role: 'admin'
        });

        results.admin = {
          message: 'Admin user created successfully',
          user: {
            _id: adminUser._id,
            email: adminUser.email,
            firstName: adminUser.firstName,
            lastName: adminUser.lastName,
            role: adminUser.role
          }
        };
        console.log('✅ Admin user created successfully');
      }
    }

    return NextResponse.json({ 
      message: 'Seeding completed',
      results
    });

  } catch (error) {
    console.error('Error during seeding:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
} 