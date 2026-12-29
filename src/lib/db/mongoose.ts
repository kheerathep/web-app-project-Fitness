import mongoose from 'mongoose';
import type { MongoMemoryServer } from 'mongodb-memory-server';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  memoryServer: MongoMemoryServer | null;
  seeded: boolean;
}

declare global {
  // eslint-disable-next-line no-var
  var __nakhonfitMongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.__nakhonfitMongooseCache ?? {
  conn: null,
  promise: null,
  memoryServer: null,
  seeded: false,
};

global.__nakhonfitMongooseCache = cached;

function shouldUseInMemoryDB(): boolean {
  if (process.env.USE_IN_MEMORY_DB === 'true') return true;
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri && process.env.NODE_ENV !== 'production') return true;
  return false;
}

export async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = (async () => {
      let uri = process.env.MONGODB_URI?.trim();
      const useMemory = shouldUseInMemoryDB();

      if (useMemory || !uri) {
        if (process.env.NODE_ENV === 'production' && !uri && process.env.USE_IN_MEMORY_DB !== 'true') {
          throw new Error(
            'MONGODB_URI is required in production (unless USE_IN_MEMORY_DB=true is explicitly set).'
          );
        }

        if (!cached.memoryServer) {
          const { MongoMemoryServer: MMS } = await import('mongodb-memory-server');
          cached.memoryServer = await MMS.create({
            instance: {
              dbName: 'nakhonfit',
            },
            binary: {
              version: process.env.MONGOMS_VERSION || '7.0.14',
            },
          });
        }
        uri = cached.memoryServer.getUri();
      }

      mongoose.set('strictQuery', true);
      const connectOptions: mongoose.ConnectOptions = {
        bufferCommands: false,
        dbName: process.env.MONGODB_DB_NAME || 'nakhonfit',
      };
      if (!useMemory && uri.startsWith('mongodb+srv://') && !/[?&]authSource=/i.test(uri)) {
        connectOptions.authSource = 'admin';
      }

      const conn = await mongoose.connect(uri, connectOptions);

      if ((useMemory || process.env.AUTO_SEED === 'true') && !cached.seeded) {
        cached.seeded = true;
        const { seedDatabase } = await import('./seed');
        await seedDatabase();
      }

      return conn;
    })();
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (err) {
    cached.promise = null;
    throw err;
  }
}

export async function disconnectDB(): Promise<void> {
  if (cached.conn) {
    await mongoose.disconnect();
    cached.conn = null;
    cached.promise = null;
  }
  if (cached.memoryServer) {
    await cached.memoryServer.stop();
    cached.memoryServer = null;
  }
  cached.seeded = false;
}
