import mongoose from 'mongoose';
import env from './env';

let memoryServer: any = null;

export async function connectDB(): Promise<void> {
  if (env.MONGODB_URI && env.MONGODB_URI !== 'mongodb://localhost:27017/healthcare-appointment-manager') {
    try {
      const conn = await mongoose.connect(env.MONGODB_URI);
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return;
    } catch (error) {
      console.warn('Failed to connect to configured MongoDB, falling back to in-memory...');
    }
  }

  const { MongoMemoryServer } = await import('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create();
  const uri = memoryServer.getUri();
  await mongoose.connect(uri);
  console.log(`In-memory MongoDB started at ${uri}`);
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
  }
}

export default connectDB;
