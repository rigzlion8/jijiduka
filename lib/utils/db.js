import mongoose from 'mongoose';
//const mongoose = require('mongoose');
import dotenv from 'dotenv';
dotenv.config();

//const MONGODB_URI = process.env.MONGODB_URI || process.env.DB_URI;
const MONGODB_URI ='mongodb+srv://rigzadmin:2794HSZxT6VTZZe@cluster0.9em0pjh.mongodb.net/fashion-ecommerce?retryWrites=true&w=majority&appName=Cluster0';
console.log(process.env.MONGODB_URI)


if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable');
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function connectDB() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 15000, // 15 seconds timeout
      socketTimeoutMS: 30000, // 30 seconds socket timeout
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      return mongoose;
    })
    .catch((err) => {
        console.error('MongoDB connection error:', err);
        throw err;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    console.error('Failed to establish MongoDB connection:', e);
    throw e;
  }

  return cached.conn;
}
//module.exports = mongoose
//module.exports.connectDB = connectDB; // For CommonJS compatibility
export default connectDB;