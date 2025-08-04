import { connectDB } from '@/lib/utils/utils';
import Order from '@/lib/models/Order';
import { getUserIdFromRequest } from '@/lib/utils/auth';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    await connectDB();
    
    const userId = await getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const {
      items,
      shippingAddress,
      paymentMethod,
      totalAmount
    } = await request.json();

    // Validate required fields
    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: 'Order must contain at least one item' },
        { status: 400 }
      );
    }

    if (!shippingAddress) {
      return NextResponse.json(
        { error: 'Shipping address is required' },
        { status: 400 }
      );
    }

    if (!paymentMethod || paymentMethod !== 'mpesa') {
      return NextResponse.json(
        { error: 'Only M-Pesa payment method is supported' },
        { status: 400 }
      );
    }



    // Create order
    const order = await Order.create({
      user: userId,
      items: items.map(item => ({
        product: item.product,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        price: item.price
      })),
      shippingAddress,
      paymentMethod,
      totalAmount,
      status: 'processing',
      paymentStatus: 'pending'
    });

    // Populate the order with product details
    const populatedOrder = await Order.findById(order._id).populate('items.product');

    return NextResponse.json({
      message: 'Order created successfully',
      order: populatedOrder
    });

  } catch (error) {
    console.error('Order creation error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    await connectDB();
    
    const userId = await getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const orders = await Order.find({ user: userId })
      .populate('items.product')
      .sort({ createdAt: -1 });

    return NextResponse.json(orders);

  } catch (error) {
    console.error('Orders fetch error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
} 