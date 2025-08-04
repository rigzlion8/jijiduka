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

export async function GET(request, { params }) {
  try {
    await connectDB();
    const product = await Product.findById(params.id);
    
    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    await connectDB();
    
    const formData = await request.formData();
    const existingProduct = await Product.findById(params.id);
    
    if (!existingProduct) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    // Handle new image uploads
    const newImages = formData.getAll('newImages');
    let imageResults = [];
    
    if (newImages.length > 0) {
      imageResults = await Promise.all(
        newImages.map(async (file) => {
          const bytes = await file.arrayBuffer();
          const buffer = Buffer.from(bytes);
          
          return new Promise((resolve, reject) => {
            cloudinary.uploader.upload_stream(
              { folder: 'products' },
              (error, result) => {
                if (error) reject(error);
                else resolve({
                  url: result.secure_url,
                  publicId: result.public_id,
                  isDeleted: false
                });
              }
            ).end(buffer);
          });
        })
      );
    }

    // Handle image deletions (soft delete)
    const deletedImageIds = formData.get('deletedImageIds') ? 
      JSON.parse(formData.get('deletedImageIds')) : [];

    // Update existing images to mark as deleted
    if (deletedImageIds.length > 0) {
      await Product.updateOne(
        { _id: params.id, 'images._id': { $in: deletedImageIds } },
        { $set: { 'images.$.isDeleted': true } }
      );
    }

    const updateData = {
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
    };

    // Add new images if any
    if (imageResults.length > 0) {
      updateData.$push = { images: { $each: imageResults } };
    }

    const product = await Product.findByIdAndUpdate(
      params.id,
      updateData,
      { new: true, runValidators: true }
    );
    
    return NextResponse.json(product);
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    await connectDB();
    
    const product = await Product.findById(params.id);
    
    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    // Soft delete the product
    product.isDeleted = true;
    await product.save();
    
    return NextResponse.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
} 