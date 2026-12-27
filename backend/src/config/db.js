import mongoose from 'mongoose';

export async function connectDatabase(uri) {
  if (!uri) throw new Error('MONGODB_URI is not set. Copy .env.example to .env first.');

  // Fail after 5 seconds instead of 30, so a lost database becomes a quick 500 response.
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  console.log(`Connected to MongoDB database "${mongoose.connection.name}"`);
}
