import mongoose from 'mongoose';

const uri = process.env.MONGODB_URI;

// Cached across hot-reloads in dev and across invocations on serverless hosts,
// so we don't open a new connection on every request.
let cached = global._mongoose;
if (!cached) cached = global._mongoose = { conn: null, promise: null };

export async function connectDB() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(uri).then((m) => m);
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
