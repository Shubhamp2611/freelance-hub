const mongoose = require('mongoose');
const env = require('./env');

async function connectDB() {
  if (!env.mongodbUri) {
    throw new Error('MONGODB_URI environment variable is required');
  }
  const conn = await mongoose.connect(env.mongodbUri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
}

module.exports = connectDB;
