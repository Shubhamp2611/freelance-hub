const dns = require('dns');
const mongoose = require('mongoose');
const env = require('./env');

async function connectDB() {
  if (!env.mongodbUri) {
    throw new Error('MONGODB_URI environment variable is required');
  }
  if (env.mongodbUri.startsWith('mongodb+srv://') && env.nodeEnv !== 'test') {
    // Workaround for local Windows DNS servers that refuse SRV lookups
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }
  const conn = await mongoose.connect(env.mongodbUri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
}

module.exports = connectDB;
