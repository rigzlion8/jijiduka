import { connectDB } from '@/lib/utils/utils';
import Product from '@/lib/models/Product';
import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_KEY,
  api_secret: process.env.CLOUDINARY_SECRET,
});

export async function GET() {
  try {
    await connectDB();
    // Get all products including soft-deleted ones for admin
    const products = await Product.find({}).sort({ createdAt: -1 });
    return NextResponse.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await connectDB();
    
    const formData = await request.formData();
    const images = formData.getAll('images');
    
    // Upload images to Cloudinary
    const imageResults = await Promise.all(
      images.map(async (file) => {
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        
        return new Promise((resolve, reject) => {
          cloudinary.uploader.upload_stream(
            { folder: 'products' },
            (error, result) => {
              if (error) reject(error);
              else resolve({
                url: result.secure_url,
                publicId: result.public_id
              });
            }
          ).end(buffer);
        });
      })
    );

    const productData = {
      name: formData.get('name'),
      description: formData.get('description') || '',
      price: parseFloat(formData.get('price')),
      discountPrice: formData.get('discountPrice') ? parseFloat(formData.get('discountPrice')) : undefined,
      category: formData.get('category'),
      stock: parseInt(formData.get('stock')) || 0,
      sizes: formData.get('sizes') ? JSON.parse(formData.get('sizes')) : [],
      colors: formData.get('colors') ? JSON.parse(formData.get('colors')) : [],
      tags: formData.get('tags') ? JSON.parse(formData.get('tags')) : [],
      isFeatured: formData.get('isFeatured') === 'true',
      isNewArrival: formData.get('isNewArrival') === 'true',
      images: imageResults
    };

    const product = await Product.create(productData);
    
    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}