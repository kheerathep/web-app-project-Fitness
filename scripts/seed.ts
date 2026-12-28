import { connectDB, disconnectDB } from '../src/lib/db/mongoose';
import { seedDatabase } from '../src/lib/db/seed';

async function main() {
  console.log('[seed] Connecting to MongoDB...');
  await connectDB();
  console.log('[seed] Running idempotent seed...');
  const stats = await seedDatabase();
  console.log('[seed] Done:', stats);
  await disconnectDB();
}

main().catch((err) => {
  console.error('[seed] Failed:', err);
  process.exit(1);
});
