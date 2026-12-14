require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET must be set in environment variables.');
    }

    const conn = await connectDB();
    console.log(`MongoDB connected: ${conn.connection.host}`);

    const server = app.listen(PORT, () => {
      console.log(`CivicFix backend server running on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
    });

    process.on('unhandledRejection', (err) => {
      console.error('Unhandled Promise Rejection:', err.message);
      server.close(() => process.exit(1));
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();

