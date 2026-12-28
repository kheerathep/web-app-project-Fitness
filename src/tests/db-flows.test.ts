import mongoose from 'mongoose';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { MongoMemoryServer } from 'mongodb-memory-server';
import { Favorite, Gym, Review, TrialBooking, User } from '@/lib/db/models';
import { recalculateGymRating, seedDatabase } from '@/lib/db/seed';

let mongoServer: MongoMemoryServer | null = null;
let dbReady = false;

beforeAll(async () => {
  try {
    const { MongoMemoryServer: MMS } = await import('mongodb-memory-server');
    mongoServer = await MMS.create({
      instance: {
        dbName: 'nakhonfit_test',
      },
      binary: {
        version: process.env.MONGOMS_VERSION || '7.0.14',
      },
    });
    const uri = mongoServer.getUri();
    mongoose.set('strictQuery', true);
    await mongoose.connect(uri, { dbName: 'nakhonfit_test' });
    await Promise.all([
      User.syncIndexes(),
      Gym.syncIndexes(),
      Review.syncIndexes(),
      Favorite.syncIndexes(),
      TrialBooking.syncIndexes(),
    ]);
    dbReady = true;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    console.warn(
      `[db-flows.test] Skipping MongoDB integration tests (mongodb-memory-server binary unavailable): ${reason}`
    );
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (mongoServer) {
    await mongoServer.stop();
    mongoServer = null;
  }
});

describe('MongoDB integration flows', () => {
  it('runs seedDatabase() idempotently with expected counts', async (ctx) => {
    if (!dbReady) ctx.skip();

    const first = await seedDatabase();
    const second = await seedDatabase();

    expect(first).toEqual(second);
    expect(second.users).toBe(5);
    expect(second.gyms).toBe(17);
    expect(await Gym.countDocuments({ status: 'APPROVED' })).toBe(16);
    expect(await Gym.countDocuments({ status: 'PENDING' })).toBe(1);
    expect(second.reviews).toBeGreaterThanOrEqual(12);
    expect(second.favorites).toBeGreaterThanOrEqual(3);
    expect(second.bookings).toBeGreaterThanOrEqual(14);
  });

  it('orders approved gyms by ascending distance via 2dsphere $geoNear', async (ctx) => {
    if (!dbReady) ctx.skip();

    const results = await Gym.aggregate<{
      slug: string;
      status: string;
      distanceMeters: number;
    }>([
      {
        $geoNear: {
          near: {
            type: 'Point',
            coordinates: [100.0616, 13.8199], // Central Nakhon Pathom [lng, lat]
          },
          distanceField: 'distanceMeters',
          spherical: true,
          query: { status: 'APPROVED' },
        },
      },
      {
        $project: {
          slug: 1,
          status: 1,
          distanceMeters: 1,
        },
      },
    ]);

    expect(results.length).toBe(16);
    for (let i = 0; i < results.length; i++) {
      expect(results[i].status).toBe('APPROVED');
      expect(typeof results[i].distanceMeters).toBe('number');
      if (i > 0) {
        expect(results[i].distanceMeters).toBeGreaterThanOrEqual(
          results[i - 1].distanceMeters
        );
      }
    }
  });

  it('enforces unique Review { gymId, userId } and recalculates gym ratings', async (ctx) => {
    if (!dbReady) ctx.skip();

    const user = await User.findOne({ email: 'user@nakhonfit.demo' });
    const gym = await Gym.findOne({ slug: 'fit-and-co-fitness-center' });
    expect(user).not.toBeNull();
    expect(gym).not.toBeNull();
    if (!user || !gym) return;

    const existingBefore = await Review.find({ gymId: gym._id }).lean();
    const initialAvg =
      existingBefore.reduce((sum, r) => sum + r.rating, 0) /
      Math.max(existingBefore.length, 1);

    const created = await Review.create({
      gymId: gym._id,
      userId: user._id,
      rating: 3,
      comment: 'Solid equipment and clean training area for testing.',
    });

    try {
      await expect(
        Review.create({
          gymId: gym._id,
          userId: user._id,
          rating: 5,
          comment: 'Duplicate review attempt should fail unique index.',
        })
      ).rejects.toMatchObject({ code: 11000 });

      await recalculateGymRating(gym._id);
      const updatedGym = await Gym.findById(gym._id).lean();
      const expectedCount = existingBefore.length + 1;
      const expectedAvg =
        Math.round(
          ((existingBefore.reduce((sum, r) => sum + r.rating, 0) + 3) /
            expectedCount) *
            10
        ) / 10;

      expect(updatedGym?.reviewsCount).toBe(expectedCount);
      expect(updatedGym?.ratingAvg).toBe(expectedAvg);
      expect(initialAvg).toBeGreaterThan(0);
    } finally {
      await Review.deleteOne({ _id: created._id });
      await recalculateGymRating(gym._id);
    }
  });

  it('supports guest TrialBooking (userId: null), unique bookingCode, and status persistence', async (ctx) => {
    if (!dbReady) ctx.skip();

    const gym = await Gym.findOne({ slug: 'jetts-central-nakhon-pathom' });
    expect(gym).not.toBeNull();
    if (!gym) return;

    const testCode = 'NF-TST999';
    const booking = await TrialBooking.create({
      bookingCode: testCode,
      gymId: gym._id,
      userId: null,
      guestName: 'Guest Tester',
      guestEmail: 'guest.tester@example.com',
      guestPhone: '0819998888',
      planName: 'Free Trial Pass',
      preferredDate: '2026-12-31',
      timeSlot: '15:00 - 16:00',
      status: 'PENDING',
    });

    try {
      expect(booking.userId).toBeNull();

      await expect(
        TrialBooking.create({
          bookingCode: testCode,
          gymId: gym._id,
          userId: null,
          guestName: 'Duplicate Code',
          guestEmail: 'dup@example.com',
          guestPhone: '0819990000',
          planName: 'Free Trial Pass',
          preferredDate: '2026-12-31',
          timeSlot: '16:00 - 17:00',
          status: 'PENDING',
        })
      ).rejects.toMatchObject({ code: 11000 });

      const checkedInAt = new Date();
      booking.status = 'CONFIRMED';
      await booking.save();
      booking.status = 'CHECKED_IN';
      booking.checkedInAt = checkedInAt;
      await booking.save();

      const reloaded = await TrialBooking.findById(booking._id).lean();
      expect(reloaded?.status).toBe('CHECKED_IN');
      expect(reloaded?.userId).toBeNull();
      expect(reloaded?.checkedInAt).toBeTruthy();
    } finally {
      await TrialBooking.deleteOne({ _id: booking._id });
    }
  });

  it('enforces unique Favorite { userId, gymId }', async (ctx) => {
    if (!dbReady) ctx.skip();

    const user = await User.findOne({ email: 'pim@nakhonfit.demo' });
    const gym = await Gym.findOne({ slug: 'baam-fitness-nakhon-pathom' });
    expect(user).not.toBeNull();
    expect(gym).not.toBeNull();
    if (!user || !gym) return;

    const favorite = await Favorite.create({
      userId: user._id,
      gymId: gym._id,
    });

    try {
      await expect(
        Favorite.create({
          userId: user._id,
          gymId: gym._id,
        })
      ).rejects.toMatchObject({ code: 11000 });
    } finally {
      await Favorite.deleteOne({ _id: favorite._id });
    }
  });
});
