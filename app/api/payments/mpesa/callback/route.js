import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/utils/utils';
import Order from '@/lib/models/Order';

export async function POST(request) {
  try {
    await connectDB();
    
    const body = await request.json();
    console.log('M-Pesa callback received:', body);

    // Extract relevant data from M-Pesa callback
    const {
      ResultCode,
      ResultDesc,
      CheckoutRequestID,
      Amount,
      MpesaReceiptNumber,
      TransactionDate,
      PhoneNumber
    } = body.Body.stkCallback;

    // Get orderId from the callback URL
    const url = new URL(request.url);
    const orderId = url.searchParams.get('orderId');
    
    console.log('Looking for order with ID:', orderId);
    console.log('Checkout Request ID:', CheckoutRequestID);
    console.log('Result Code:', ResultCode);
    console.log('Result Description:', ResultDesc);

    // Find order by orderId
    const order = await Order.findById(orderId);

    if (!order) {
      console.error('Order not found for order ID:', orderId);
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    console.log('Found order:', order._id);
    console.log('Current payment status:', order.paymentStatus);
    console.log('Current order status:', order.status);

    // Update order based on result
    if (ResultCode === 0) {
      // Payment successful
      const updateData = {
        paymentStatus: 'completed',
        paymentId: MpesaReceiptNumber || CheckoutRequestID,
        status: 'processing' // Keep as processing since payment is complete but order needs to be shipped
      };
      
      await Order.findByIdAndUpdate(order._id, updateData);
      
      console.log(`Order ${order._id} payment completed successfully`);
      console.log(`M-Pesa Receipt Number: ${MpesaReceiptNumber}`);
      console.log(`Updated payment status: completed`);
      console.log(`Updated order status: processing (ready for shipping)`);
    } else {
      // Payment failed
      const updateData = {
        paymentStatus: 'failed',
        paymentId: CheckoutRequestID,
        status: 'cancelled' // Cancel the order if payment failed
      };
      
      await Order.findByIdAndUpdate(order._id, updateData);
      
      console.log(`Order ${order._id} payment failed: ${ResultDesc}`);
      console.log(`Updated payment status: failed`);
      console.log(`Updated order status: cancelled`);
    }

    // Return success response to M-Pesa
    return NextResponse.json({
      ResultCode: 0,
      ResultDesc: "Success"
    });

  } catch (error) {
    console.error('M-Pesa callback error:', error);
    return NextResponse.json(
      { error: 'Callback processing failed' },
      { status: 500 }
    );
  }
} 