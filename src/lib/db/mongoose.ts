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

function describeMongoUriSafely(rawUri: string) {
  const trimmed = rawUri.trim();
  const base = {
    startsWithSrv: trimmed.startsWith('mongodb+srv://'),
    startsWithMongo: trimmed.startsWith('mongodb://'),
    hasOuterQuotes:
      (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")),
    hasOuterAngles: trimmed.startsWith('<') && trimmed.endsWith('>'),
    hasWhitespaceInside: /\s/.test(trimmed),
    atSignCount: (trimmed.match(/@/g) ?? []).length,
    parseOk: false,
  };

  try {
    const parsed = new URL(trimmed);
    const rawPassword = parsed.password;
    let decodedPassword = rawPassword;
    try {
      decodedPassword = decodeURIComponent(rawPassword);
    } catch {
      // Keep rawPassword if percent-decoding fails
    }

    return {
      ...base,
      parseOk: true,
      username: parsed.username,
      host: parsed.host,
      pathname: parsed.pathname,
      authSourceParam: parsed.searchParams.get('authSource'),
      passwordEmpty: rawPassword.length === 0,
      passwordHasAngleBrackets: decodedPassword.includes('<') || decodedPassword.includes('>'),
      passwordHasQuotes: decodedPassword.includes('"') || decodedPassword.includes("'"),
      passwordHasNonAscii: /[^\x00-\x7F]/.test(decodedPassword),
      passwordLooksPlaceholder: /db_password|password|รหัส/i.test(decodedPassword),
    };
  } catch {
    return base;
  }
}

export async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = (async () => {
      const rawUri = process.env.MONGODB_URI ?? '';
      let uri = rawUri.trim();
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

      let conn: typeof mongoose;
      try {
        conn = await mongoose.connect(uri, connectOptions);
      } catch (err) {
        if (!useMemory && uri) {
          console.error('[MongoDB Connect Diagnostic]', describeMongoUriSafely(rawUri));
        }
        throw err;
      }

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
