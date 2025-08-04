import { NextResponse } from 'next/server';
import axios from 'axios';

// Mpesa credentials
const MPESA_CONSUMER_KEY = process.env.MPESA_CONSUMER_KEY;
const MPESA_CONSUMER_SECRET = process.env.MPESA_CONSUMER_SECRET;
const MPESA_BUSINESS_SHORT_CODE = process.env.MPESA_BUSINESS_SHORT_CODE;
const MPESA_PASSKEY = process.env.MPESA_PASSKEY;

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

export async function GET() {
  try {
    console.log('Testing M-Pesa credentials...');
    console.log('Consumer Key:', MPESA_CONSUMER_KEY ? 'SET' : 'MISSING');
    console.log('Consumer Secret:', MPESA_CONSUMER_SECRET ? 'SET' : 'MISSING');
    console.log('Business Short Code:', MPESA_BUSINESS_SHORT_CODE);
    console.log('Passkey:', MPESA_PASSKEY ? 'SET' : 'MISSING');

    // Test access token generation
    const accessToken = await getMpesaAccessToken();
    console.log('Access token generated successfully');

    // Test password generation
    const { password, timestamp } = generatePassword();
    console.log('Password generated successfully');
    console.log('Timestamp:', timestamp);

    return NextResponse.json({
      success: true,
      message: 'M-Pesa credentials are working',
      accessToken: accessToken ? 'GENERATED' : 'FAILED',
      password: password ? 'GENERATED' : 'FAILED',
      timestamp: timestamp,
      credentials: {
        consumerKey: MPESA_CONSUMER_KEY ? 'SET' : 'MISSING',
        consumerSecret: MPESA_CONSUMER_SECRET ? 'SET' : 'MISSING',
        businessShortCode: MPESA_BUSINESS_SHORT_CODE,
        passkey: MPESA_PASSKEY ? 'SET' : 'MISSING'
      }
    });

  } catch (error) {
    console.error('M-Pesa test error:', error);
    return NextResponse.json({
      success: false,
      error: error.message,
      credentials: {
        consumerKey: MPESA_CONSUMER_KEY ? 'SET' : 'MISSING',
        consumerSecret: MPESA_CONSUMER_SECRET ? 'SET' : 'MISSING',
        businessShortCode: MPESA_BUSINESS_SHORT_CODE,
        passkey: MPESA_PASSKEY ? 'SET' : 'MISSING'
      }
    }, { status: 500 });
  }
} 