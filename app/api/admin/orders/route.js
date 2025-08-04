import { connectDB } from '@/lib/utils/utils';
import Order from '@/lib/models/Order';
import User from '@/lib/models/User';
import { getUserIdFromRequest } from '@/lib/utils/auth';
import { NextResponse } from 'next/server';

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

    // Check if user is admin (you'll need to implement this check)
    // For now, we'll allow access - you should add proper admin role checking
    const user = await User.findById(userId);
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    const orders = await Order.find({})
      .populate('user', 'email name')
      .populate('items.product')
      .sort({ createdAt: -1 });

    return NextResponse.json(orders);

  } catch (error) {
    console.error('Admin orders fetch error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
} 