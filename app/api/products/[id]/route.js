import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/utils/utils';
import Product from '@/lib/models/Product';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    
    if (!id) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    await connectDB();
    
    // Exclude soft-deleted products for users
    const product = await Product.findOne({ _id: id, isDeleted: { $ne: true } });
    
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 });
  }
} 