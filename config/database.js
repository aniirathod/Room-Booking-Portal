const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/meeting_room_booking';
    const conn = await mongoose.connect(mongoURI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Database connection error:', error.message);
    console.error('\n💡 Troubleshooting:');
    console.error('1. Make sure MongoDB is running locally, OR');
    console.error('2. Set MONGODB_URI in .env file to your MongoDB Atlas connection string');
    console.error('3. For local MongoDB, start it with: mongod (or use MongoDB service)');
    process.exit(1);
  }
};

module.exports = connectDB;

