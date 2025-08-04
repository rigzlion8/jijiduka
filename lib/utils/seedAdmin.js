import bcrypt from 'bcryptjs';
import User from '../../lib/models/User.js';
import connectDB from '../../lib/utils/db.js';

async function seedAdmin() {
  try {
    await connectDB();
    const plainPassword = 'admin123'; // Hardcode for verification
    const hashedPassword = await bcrypt.hash(plainPassword, 12);
    
    //console.log('Generated hash:', hashedPassword);
    //console.log('Verification test:', await bcrypt.compare(plainPassword, hashedPassword));

    await User.create({
      email: 'rigz@gmail.com',
      password: hashedPassword, // Use plain password for verification
      role: 'admin',
      firstName: 'Admin',
      lastName: 'Admin',
      phone: '254700000000'
    });

    console.log('✅ Admin created. Verification:');
  } catch (error) {
    console.error('❌ Seed error:', error);
  } finally {
    process.exit();
  }
}

seedAdmin();