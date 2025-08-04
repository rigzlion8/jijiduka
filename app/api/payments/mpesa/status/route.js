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

    const { checkoutRequestId, orderId } = await request.json();

    // Validate required fields
    if (!checkoutRequestId || !orderId) {
      return NextResponse.json(
        { error: 'Checkout request ID and order ID are required' },
        { status: 400 }
      );
    }

    // Fetch the order
    const order = await Order.findById(orderId);
    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // Verify order belongs to user
    if (order.user.toString() !== userId) {
      return NextResponse.json(
        { error: 'Unauthorized access to order' },
        { status: 403 }
      );
    }

    // In a real implementation, you would:
    // 1. Call M-Pesa API to check payment status
    // 2. Handle the response
    // 3. Update order status based on response

    // For now, we'll simulate the status check
    // In a real app, you'd call the M-Pesa API here
    const paymentStatus = await checkMpesaPaymentStatus(checkoutRequestId);

    if (paymentStatus === 'completed') {
      // Update order status
      order.paymentStatus = 'completed';
      order.status = 'processing';
      await order.save();

      console.log(`Payment completed for order ${orderId}`);
    } else if (paymentStatus === 'failed') {
      order.paymentStatus = 'failed';
      await order.save();

      console.log(`Payment failed for order ${orderId}`);
    }

    return NextResponse.json({
      status: paymentStatus,
      orderId: orderId
    });

  } catch (error) {
    console.error('M-Pesa payment status check error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

// Simulate M-Pesa payment status check
async function checkMpesaPaymentStatus(checkoutRequestId) {
  // In a real implementation, this would call the M-Pesa API
  // For now, we'll simulate different responses based on time
  
  // Simulate payment completion after some time
  const timeSinceRequest = Date.now() - parseInt(checkoutRequestId.split('_')[2]);
  
  if (timeSinceRequest > 30000) { // 30 seconds
    // Simulate successful payment
    return 'completed';
  } else if (timeSinceRequest > 15000) { // 15 seconds
    // Simulate failed payment (for testing)
    return Math.random() > 0.7 ? 'failed' : 'pending';
  } else {
    // Still pending
    return 'pending';
  }
} 