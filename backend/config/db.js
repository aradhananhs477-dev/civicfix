const mongoose = require('mongoose');

const connectDB = async (uriOverride) => {
  const mongoUri = uriOverride || process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI environment variable is not defined.');
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });

  return conn;
};

module.exports = connectDB;

