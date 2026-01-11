
import mongoose from 'mongoose';
import dotenv from 'dotenv';


if (process.env.NODE_ENV !== 'test') {
  dotenv.config();
}

const connectDB = async () => {
  try {
        if (process.env.NODE_ENV === 'test') {
      console.log(' Test environment - MongoDB connection handled by TestServer');
      return;
    }

    const mongoURI = process.env.MONGODB_URI;
    
    if (!mongoURI) {
      throw new Error('MONGODB_URI is not defined in environment variables');
    }

    await mongoose.connect(mongoURI);
    console.log(' MongoDB Atlas connected ');
  } catch (error) {
    console.error(' MongoDB connection error:', error);
    process.exit(1);
  }
};

export default connectDB;