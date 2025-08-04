import { connectDB } from '@/lib/utils/utils';
import Cart from '@/lib/models/Cart';
import { getUserIdFromRequest } from '@/lib/utils/auth';
import { NextResponse } from 'next/server';

connectDB();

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

    await Cart.findOneAndDelete({ user: userId });
    
    return NextResponse.json({ message: 'Cart cleared successfully' }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
} 