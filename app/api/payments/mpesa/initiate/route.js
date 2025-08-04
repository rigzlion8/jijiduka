import { connectDB } from '@/lib/utils/utils';
import Order from '@/lib/models/Order';
import { getUserIdFromRequest } from '@/lib/utils/auth';
import { NextResponse } from 'next/server';
import axios from 'axios';
import crypto from 'crypto';

// Mpesa credentials
const MPESA_CONSUMER_KEY = process.env.MPESA_CONSUMER_KEY;
const MPESA_CONSUMER_SECRET = process.env.MPESA_CONSUMER_SECRET;
const MPESA_BUSINESS_SHORT_CODE = process.env.MPESA_BUSINESS_SHORT_CODE;
const MPESA_PASSKEY = process.env.MPESA_PASSKEY;
const MPESA_CALLBACK_URL = process.env.MPESA_CALLBACK_URL;

// Generate access token
async function getMpesaAccessToken() {
  try {
    const auth = Buffer.from(`${MPESA_CONSUMER_KEY}:${MPESA_CONSUMER_SECRET}`).toString('base64');
    
    const response = await axios.get('https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials', {
      headers: {
        Authorization: `Basic ${auth}`
      }
    });
    
    return response.data.access_token;
  } catch (error) {
    console.error('Error getting Mpesa access token:', error);
    throw error;
  }
}

// Generate security credential (password)
function generatePassword() {
  const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, -3);
  const password = Buffer.from(`${MPESA_BUSINESS_SHORT_CODE}${MPESA_PASSKEY}${timestamp}`).toString('base64');
  return { password, timestamp };
}

// Format phone number for M-Pesa
function formatPhoneNumber(phoneNumber) {
  // Remove any non-digit characters except +
  let cleaned = phoneNumber.replace(/[^\d+]/g, '');
  
  // Remove + if present
  cleaned = cleaned.replace(/^\+/, '');
  
  // Handle different formats
  if (cleaned.startsWith('0')) {
    // Convert 07xxxxxxxx to 2547xxxxxxxx
    return '254' + cleaned.substring(1);
  } else if (cleaned.startsWith('254')) {
    // Already in correct format
    return cleaned;
  } else if (cleaned.startsWith('7')) {
    // Convert 7xxxxxxxx to 2547xxxxxxxx
    return '254' + cleaned;
  } else {
    // Assume it's already in the correct format
    return cleaned;
  }
}

// Validate phone number for sandbox environment
function validateSandboxPhoneNumber(phoneNumber) {
  // For sandbox, we'll accept any valid Kenyan phone number format
  // In production, you might want to add more validation
  const formatted = formatPhoneNumber(phoneNumber);
  return formatted.match(/^254[17]\d{8}$/);
}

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

    const requestBody = await request.json();
    console.log('M-Pesa request body:', requestBody);
    
    const { orderId, amount, phoneNumber } = requestBody;

    // Validate required fields
    if (!orderId || !amount || !phoneNumber) {
      return NextResponse.json(
        { error: 'Order ID, amount, and phone number are required' },
        { status: 400 }
      );
    }

    // Fetch the order
    const order = await Order.findById(orderId).populate('items.product');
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

    // Check if order is already paid
    if (order.paymentStatus === 'completed') {
      return NextResponse.json(
        { error: 'Order is already paid' },
        { status: 400 }
      );
    }

    // Format and validate phone number
    const formattedPhone = formatPhoneNumber(phoneNumber);
    
    if (!validateSandboxPhoneNumber(phoneNumber)) {
      return NextResponse.json(
        { error: 'Invalid phone number format. Please use format: 254700000000' },
        { status: 400 }
      );
    }

    // Ensure amount is an integer (M-Pesa requirement)
    const mpesaAmount = Math.round(amount);

    console.log(`Initiating M-Pesa payment for order ${orderId}:`);
    console.log(`- Original Amount: KSh ${amount}`);
    console.log(`- M-Pesa Amount: KSh ${mpesaAmount}`);
    console.log(`- Original Phone: ${phoneNumber}`);
    console.log(`- Formatted Phone: ${formattedPhone}`);

    // Get M-Pesa access token
    const accessToken = await getMpesaAccessToken();
    const { password, timestamp } = generatePassword();
    
    // Prepare M-Pesa STK Push request
    const paymentData = {
      BusinessShortCode: MPESA_BUSINESS_SHORT_CODE,
      Password: password,
      Timestamp: timestamp,
      TransactionType: 'CustomerPayBillOnline',
      Amount: mpesaAmount,
      PartyA: formattedPhone,
      PartyB: MPESA_BUSINESS_SHORT_CODE,
      PhoneNumber: formattedPhone,
      CallBackURL: `${MPESA_CALLBACK_URL}?orderId=${orderId}`,
      AccountReference: `ORDER-${orderId.toString().slice(-6)}`,
      TransactionDesc: 'Fashion purchase'
    };

    console.log('M-Pesa payment data:', paymentData);

    // Make M-Pesa API call
    const response = await axios.post(
      'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
      paymentData,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('M-Pesa API response:', response.data);

    // Check if the API call was successful
    if (response.data.ResponseCode === '0' || response.data.ResultCode === 0) {
      // Payment initiated successfully
      const checkoutRequestId = response.data.CheckoutRequestID;
      
      // Update order with payment information
      order.paymentId = checkoutRequestId;
      order.phoneNumber = formattedPhone;
      await order.save();

      console.log(`M-Pesa payment initiated successfully for order ${orderId}`);
      console.log(`- Checkout Request ID: ${checkoutRequestId}`);
      console.log(`- Customer Message: ${response.data.CustomerMessage}`);

      return NextResponse.json({
        message: 'Payment initiated successfully',
        checkoutRequestId: checkoutRequestId,
        orderId: orderId,
        customerMessage: response.data.CustomerMessage
      });
    } else {
      // M-Pesa API returned an error
      console.error('M-Pesa API error:', response.data);
      return NextResponse.json(
        { error: response.data.ResponseDescription || response.data.ResultDesc || 'Failed to initiate M-Pesa payment' },
        { status: 400 }
      );
    }

  } catch (error) {
    console.error('M-Pesa payment initiation error:', error);
    
    // Handle specific M-Pesa API errors
    if (error.response?.data) {
      console.error('M-Pesa API error response:', error.response.data);
      return NextResponse.json(
        { error: error.response.data.errorMessage || error.response.data.ResponseDescription || error.response.data.ResultDesc || 'M-Pesa payment failed' },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: error.message || 'Failed to initiate M-Pesa payment' },
      { status: 500 }
    );
  }
} 