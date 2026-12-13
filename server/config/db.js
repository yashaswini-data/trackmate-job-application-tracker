const mongoose = require('mongoose');

/**
 * Establishes a connection to MongoDB Atlas using the MONGO_URI environment variable.
 * Fails fast with a clear error message if credentials or network connectivity fail.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  const conn = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
};

module.exports = connectDB;
