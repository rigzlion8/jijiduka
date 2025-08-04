import mongoose from 'mongoose';

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

// Database connection
export async function connectDB() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(process.env.MONGODB_URI, {
      bufferCommands: true // Changed to true to allow buffering
    }).then(mongoose => mongoose);
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

// Auth utilities
export const getUserIdFromToken = async (request) => {
  try {
    const cookie = request.cookies.get('token');
    if (!cookie) return null;
    
    const { verify } = await import('jsonwebtoken');
    const decoded = verify(cookie.value, process.env.JWT_SECRET);
    return decoded.userId;
  } catch (error) {
    return null;
  }
};