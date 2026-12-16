import mongoose from 'mongoose';

export async function connectDatabase(uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fluorain') {
  await mongoose.connect(uri);
  return mongoose.connection;
}
