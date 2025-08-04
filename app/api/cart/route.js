import { connectDB } from '@/lib/utils/utils';
import Cart from '@/lib/models/Cart';
import Product from '@/lib/models/Product';
//import { getUserIdFromToken } from '@/lib/utils/auth';
import { getUserIdFromRequest, getUserIdFromRequest as getUserIdFromToken } from '@/lib/utils/auth';
import { NextResponse } from 'next/server';

connectDB();

// Helper function to normalize size and color values for comparison
const normalizeValue = (value) => {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  return value.toString().trim();
};

// Get user's cart
export async function GET(request) {
  try {
    await connectDB(); // Ensure database is connected
    
    const userId = await getUserIdFromToken(request);
    if (!userId) {
      // Return 401 for unauthenticated users to be consistent with other protected routes
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const cart = await Cart.findOne({ user: userId }).populate('items.product');
    
    if (!cart) {
      return NextResponse.json({ items: [] }, { status: 200 });
    }
    
    // Clean up orphaned items (products that no longer exist)
    const originalItemCount = cart.items.length;
    cart.items = cart.items.filter(item => {
      return item.product !== null && item.product !== undefined;
    });
    
    // If we cleaned up any items, save the cart
    if (cart.items.length !== originalItemCount) {
      await cart.save();
      console.log(`Cleaned ${originalItemCount - cart.items.length} orphaned items from cart ${cart._id}`);
    }
    
    return NextResponse.json(cart, { status: 200 });
  } catch (error) {
    console.error('Cart GET error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

// Add item to cart
export async function POST(request) {
  try {
    await connectDB(); // Ensure database is connected
    
    const userId = await getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json(
        { error: 'Not authorized' },
        { status: 401 }
      );
    }

    const { productId, quantity, size, color } = await request.json();

    // Check if product exists (for demo purposes, we'll allow any valid ObjectId)
    // In a real app, you'd want to verify the product exists in the database
    if (!productId || typeof productId !== 'string') {
      return NextResponse.json(
        { error: 'Invalid product ID' },
        { status: 400 }
      );
    }

    // Normalize size and color values
    const normalizedSize = normalizeValue(size);
    const normalizedColor = normalizeValue(color);

    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
      cart = await Cart.create({
        user: userId,
        items: [{ product: productId, quantity, size: normalizedSize, color: normalizedColor }]
      });
    } else {
      const existingItemIndex = cart.items.findIndex(
        item => {
          const itemSize = normalizeValue(item.size);
          const itemColor = normalizeValue(item.color);
          return item.product.toString() === productId && 
                 itemSize === normalizedSize && 
                 itemColor === normalizedColor;
        }
      );

      if (existingItemIndex >= 0) {
        cart.items[existingItemIndex].quantity += quantity;
      } else {
        cart.items.push({ product: productId, quantity, size: normalizedSize, color: normalizedColor });
      }

      await cart.save();
    }

    const populatedCart = await Cart.findById(cart._id).populate('items.product');
    
    return NextResponse.json(populatedCart, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

// Update cart item quantity
export async function PUT(request) {
  try {
    await connectDB(); // Ensure database is connected
    
    const userId = await getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json(
        { error: 'Not authorized' },
        { status: 401 }
      );
    }

    const { productId, quantity, size, color } = await request.json();

    // Normalize size and color values
    const normalizedSize = normalizeValue(size);
    const normalizedColor = normalizeValue(color);

    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return NextResponse.json(
        { error: 'Cart not found' },
        { status: 404 }
      );
    }

    const itemIndex = cart.items.findIndex(
      item => {
        const itemSize = normalizeValue(item.size);
        const itemColor = normalizeValue(item.color);
        return item.product.toString() === productId && 
               itemSize === normalizedSize && 
               itemColor === normalizedColor;
      }
    );

    if (itemIndex === -1) {
      // Item not found, but don't return 404 - just return empty cart
      return NextResponse.json(
        { items: [] },
        { status: 200 }
      );
    }

    if (quantity <= 0) {
      cart.items.splice(itemIndex, 1);
    } else {
      cart.items[itemIndex].quantity = quantity;
    }

    await cart.save();
    const populatedCart = await Cart.findById(cart._id).populate('items.product');
    
    return NextResponse.json(populatedCart, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

// Remove item from cart
export async function DELETE(request) {
  try {
    await connectDB(); // Ensure database is connected
    
    const userId = await getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json(
        { error: 'Not authorized' },
        { status: 401 }
      );
    }

    const { productId, size, color } = await request.json();

    // Normalize size and color values
    const normalizedSize = normalizeValue(size);
    const normalizedColor = normalizeValue(color);

    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return NextResponse.json(
        { error: 'Cart not found' },
        { status: 404 }
      );
    }

    const itemIndex = cart.items.findIndex(
      item => {
        const itemSize = normalizeValue(item.size);
        const itemColor = normalizeValue(item.color);
        return item.product.toString() === productId && 
               itemSize === normalizedSize && 
               itemColor === normalizedColor;
      }
    );

    if (itemIndex === -1) {
      // Item not found, but don't return 404 - just return empty cart
      return NextResponse.json(
        { items: [] },
        { status: 200 }
      );
    }

    cart.items.splice(itemIndex, 1);
    await cart.save();
    
    const populatedCart = await Cart.findById(cart._id).populate('items.product');
    return NextResponse.json(populatedCart, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}