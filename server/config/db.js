const mongoose = require('mongoose');

let lastConnectionError = null;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes('<username>') || uri.includes('<password>')) {
    const msg =
      'MONGODB_URI is not configured. Please set a valid MongoDB Atlas connection string in your .env file.';
    lastConnectionError = msg;
    console.error(`\n[Database Error] ${msg}\n`);
    return false;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });
    lastConnectionError = null;
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    lastConnectionError = error.message;
    console.error(`[Database Error] Failed to connect to MongoDB: ${error.message}`);
    return false;
  }
};

const isDBConnected = () => mongoose.connection.readyState === 1;

const getDBError = () =>
  lastConnectionError ||
  'Database is not connected. Please verify MONGODB_URI and MongoDB Atlas network access.';

module.exports = {
  connectDB,
  isDBConnected,
  getDBError,
};
