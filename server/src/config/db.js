import mongoose from 'mongoose';

let isConnected = false;

export async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pratik_portfolio';
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 4000,
    });
    isConnected = true;
    console.log(`[MongoDB] Connected: ${mongoose.connection.name}`);
  } catch (err) {
    isConnected = false;
    console.warn(`[MongoDB] Not connected (${err.message}). Running with in-memory fallback data.`);
  }
  return isConnected;
}

export function getDBStatus() {
  return isConnected && mongoose.connection.readyState === 1;
}
