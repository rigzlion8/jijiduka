import { connectDB } from '@/lib/utils/utils';
import Product from '@/lib/models/Product';
import { NextResponse } from 'next/server';

export async function DELETE() {
  try {
    await connectDB();
    
    // Delete all products
    const result = await Product.deleteMany({});
    
    return NextResponse.json({ 
      message: 'All products cleared successfully',
      deletedCount: result.deletedCount
    });

  } catch (error) {
    console.error('Error clearing products:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
} 