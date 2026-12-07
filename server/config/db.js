const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

let cached = global._mongooseCache;
if (!cached) {
  cached = global._mongooseCache = { conn: null, promise: null, seeded: false };
}

async function seedDefaultUser() {
  if (cached.seeded) return;
  const existing = await User.findOne({
    $or: [{ username: 'admin' }, { email: 'admin@jojoelectronic.com' }],
  });
  if (!existing) {
    const defaultPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'admin123';
    const passwordHash = await bcrypt.hash(defaultPassword, 10);
    await User.create({
      username: 'admin',
      email: 'admin@jojoelectronic.com',
      passwordHash,
      role: 'admin',
    });
  }
  cached.seeded = true;
}

async function connectDB() {
  if (cached.conn) {
    await seedDefaultUser();
    return cached.conn;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not defined.');
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 10000,
      })
      .then((mongooseInstance) => mongooseInstance);
  }

  cached.conn = await cached.promise;
  await seedDefaultUser();
  return cached.conn;
}

module.exports = { connectDB, seedDefaultUser };
