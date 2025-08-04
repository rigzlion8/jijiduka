import { connectDB } from '@/lib/utils/utils';
import { getUserIdFromToken } from '@/lib/utils/auth';
import Cart from '@/lib/models/Cart';
import Order from '@/lib/models/Order';
import User from '@/lib/models/User';
import { NextResponse } from 'next/server';
import axios from 'axios';
import crypto from 'crypto';

connectDB();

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

export async function POST(request) {
  try {
    const userId = await getUserIdFromToken(request);
    if (!userId) {
      return NextResponse.json(
        { error: 'Not authorized' },
        { status: 401 }
      );
    }

    const { shippingAddressId, phone } = await request.json();

    // Get user with addresses
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Get shipping address
    const shippingAddress = user.addresses.find(
      addr => addr._id.toString() === shippingAddressId
    );
    if (!shippingAddress) {
      return NextResponse.json(
        { error: 'Shipping address not found' },
        { status: 400 }
      );
    }

    // Get cart items
    const cart = await Cart.findOne({ user: userId }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      return NextResponse.json(
        { error: 'Cart is empty' },
        { status: 400 }
      );
    }

    // Calculate total amount
    const totalAmount = cart.items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    // Create order (pending payment)
    const order = await Order.create({
      user: userId,
      items: cart.items.map(item => ({
        product: item.product._id,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        price: item.product.price
      })),
      shippingAddress: {
        street: shippingAddress.street,
        city: shippingAddress.city,
        state: shippingAddress.state,
        country: shippingAddress.country,
        postalCode: shippingAddress.postalCode
      },
      paymentMethod: 'mpesa',
      paymentStatus: 'pending',
      totalAmount,
      status: 'processing'
    });

    // Initiate Mpesa payment
    const accessToken = await getMpesaAccessToken();
    const { password, timestamp } = generatePassword();
    
    const paymentData = {
      BusinessShortCode: MPESA_BUSINESS_SHORT_CODE,
      Password: password,
      Timestamp: timestamp,
      TransactionType: 'CustomerPayBillOnline',
      Amount: totalAmount,
      PartyA: phone,
      PartyB: MPESA_BUSINESS_SHORT_CODE,
      PhoneNumber: phone,
      CallBackURL: `${MPESA_CALLBACK_URL}?orderId=${order._id}`,
      AccountReference: `ORDER-${order._id.toString().slice(-6)}`,
      TransactionDesc: 'Fashion purchase'
    };

    const response = await axios.post(
      'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
      paymentData,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    return NextResponse.json({
      response: response.data,
      orderId: order._id
    }, { status: 200 });

  } catch (error) {
    console.error('Mpesa payment error:', error);
    return NextResponse.json(
      { error: error.response?.data?.errorMessage || error.message },
      { status: 500 }
    );
  }
}