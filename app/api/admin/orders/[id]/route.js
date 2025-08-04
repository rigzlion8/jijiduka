import { connectDB } from '@/lib/utils/utils';
import Order from '@/lib/models/Order';
import User from '@/lib/models/User';
import { getUserIdFromRequest } from '@/lib/utils/auth';
import { NextResponse } from 'next/server';

export async function PUT(request, { params }) {
  try {
    await connectDB();
    
    const userId = await getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Check if user is admin
    const user = await User.findById(userId);
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const { status } = await request.json();

    // Validate status
    const validStatuses = ['processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      );
    }

    const order = await Order.findById(id);
    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // Update order status
    order.status = status;
    await order.save();

    return NextResponse.json({
      message: 'Order status updated successfully',
      order: order
    });

  } catch (error) {
    console.error('Admin order update error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
} 