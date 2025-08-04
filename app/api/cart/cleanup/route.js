import { connectDB } from '@/lib/utils/utils';
import Cart from '@/lib/models/Cart';
import { getUserIdFromRequest } from '@/lib/utils/auth';
import { NextResponse } from 'next/server';

// Helper function to normalize size and color values for comparison
const normalizeValue = (value) => {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  return value.toString().trim();
};

export async function POST(request) {
  try {
    await connectDB();
    
    const userId = await getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json(
        { error: 'Not authorized' },
        { status: 401 }
      );
    }

    const cart = await Cart.findOne({ user: userId }).populate('items.product');
    
    if (!cart) {
      return NextResponse.json({ message: 'No cart found' }, { status: 200 });
    }

    let cleanedItems = [];
    const itemMap = new Map();

    // Process each item and merge duplicates
    for (const item of cart.items) {
      if (!item.product) {
        // Skip orphaned items (products that no longer exist)
        continue;
      }

      const productId = item.product._id.toString();
      const normalizedSize = normalizeValue(item.size);
      const normalizedColor = normalizeValue(item.color);
      
      // Create a unique key for the item
      const itemKey = `${productId}-${normalizedSize}-${normalizedColor}`;
      
      if (itemMap.has(itemKey)) {
        // Merge with existing item
        const existingItem = itemMap.get(itemKey);
        existingItem.quantity += item.quantity;
      } else {
        // Add new item
        itemMap.set(itemKey, {
          product: item.product._id,
          quantity: item.quantity,
          size: normalizedSize,
          color: normalizedColor
        });
      }
    }

    // Convert map back to array
    cleanedItems = Array.from(itemMap.values());

    // Update cart with cleaned items
    cart.items = cleanedItems;
    await cart.save();

    const populatedCart = await Cart.findById(cart._id).populate('items.product');
    
    return NextResponse.json({
      message: `Cart cleaned. Removed ${cart.items.length - cleanedItems.length} duplicate items.`,
      cart: populatedCart
    }, { status: 200 });

  } catch (error) {
    console.error('Cart cleanup error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
} 