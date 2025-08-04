import { connectDB } from '@/lib/utils/utils';
import User from '@/lib/models/User';
import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    await connectDB();

    // Check if admin user already exists
    const existingAdmin = await User.findOne({ email: 'admin@fashionstore.com' });
    if (existingAdmin) {
      return NextResponse.json({ 
        message: 'Admin user already exists',
        user: {
          _id: existingAdmin._id,
          email: existingAdmin.email,
          firstName: existingAdmin.firstName,
          lastName: existingAdmin.lastName,
          role: existingAdmin.role
        }
      });
    }

    // Create admin user
    const hashedPassword = await bcrypt.hash('admin123', 12);
    
    const adminUser = await User.create({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@fashionstore.com',
      password: hashedPassword,
      role: 'admin'
    });

    console.log('Admin user created successfully');

    return NextResponse.json({ 
      message: 'Admin user created successfully',
      user: {
        _id: adminUser._id,
        email: adminUser.email,
        firstName: adminUser.firstName,
        lastName: adminUser.lastName,
        role: adminUser.role
      }
    });

  } catch (error) {
    console.error('Error creating admin user:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
} 