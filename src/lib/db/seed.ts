import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { Favorite, Gym, Review, TrialBooking, User } from './models';
import { PENDING_DEMO_GYM, SEED_GYMS, type SeedGymInput } from './seed-data';
import type { BookingStatus } from '@/types/domain';

function daysAgo(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}

function formatDateOffset(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export async function recalculateGymRating(gymId: mongoose.Types.ObjectId): Promise<void> {
  const agg = await Review.aggregate<{ _id: null; avg: number; count: number }>([
    { $match: { gymId } },
    {
      $group: {
        _id: null,
        avg: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (agg.length > 0) {
    await Gym.updateOne(
      { _id: gymId },
      {
        $set: {
          ratingAvg: Math.round(agg[0].avg * 10) / 10,
          reviewsCount: agg[0].count,
        },
      }
    );
  } else {
    await Gym.updateOne(
      { _id: gymId },
      {
        $set: {
          ratingAvg: 0,
          reviewsCount: 0,
        },
      }
    );
  }
}

export async function seedDatabase(): Promise<{
  users: number;
  gyms: number;
  reviews: number;
  favorites: number;
  bookings: number;
}> {
  const passwordHash = await bcrypt.hash('Demo@1234', 10);

  const accountDefs = [
    {
      name: 'Napat Member',
      email: 'user@nakhonfit.demo',
      role: 'USER' as const,
      phone: '081 234 5678',
    },
    {
      name: 'Somsak Gym Owner',
      email: 'owner@nakhonfit.demo',
      role: 'GYM_OWNER' as const,
      phone: '086 366 6464',
    },
    {
      name: 'NakhonFit Admin',
      email: 'admin@nakhonfit.demo',
      role: 'ADMIN' as const,
      phone: '034 100 999',
    },
    {
      name: 'Pimchanok Runner',
      email: 'pim@nakhonfit.demo',
      role: 'USER' as const,
      phone: '089 111 2233',
    },
    {
      name: 'Kittipong Lifter',
      email: 'kit@nakhonfit.demo',
      role: 'USER' as const,
      phone: '082 444 5566',
    },
  ];

  const userDocs = new Map<string, mongoose.Types.ObjectId>();
  for (const acc of accountDefs) {
    const doc = await User.findOneAndUpdate(
      { email: acc.email },
      {
        $setOnInsert: {
          name: acc.name,
          email: acc.email,
          passwordHash,
          role: acc.role,
          provider: 'credentials',
          phone: acc.phone,
        },
      },
      { upsert: true, new: true }
    );
    userDocs.set(acc.email, doc._id);
  }

  const demoUserId = userDocs.get('user@nakhonfit.demo')!;
  const ownerId = userDocs.get('owner@nakhonfit.demo')!;
  const pimId = userDocs.get('pim@nakhonfit.demo')!;
  const kitId = userDocs.get('kit@nakhonfit.demo')!;

  const allGyms: SeedGymInput[] = [...SEED_GYMS, PENDING_DEMO_GYM];
  const gymIdBySlug = new Map<string, mongoose.Types.ObjectId>();

  for (const g of allGyms) {
    const doc = await Gym.findOneAndUpdate(
      { slug: g.slug },
      {
        $setOnInsert: {
          slug: g.slug,
          legacyId: g.legacyId,
          name: g.name,
          description: g.description,
          address: g.address,
          district: g.district,
          location: {
            type: 'Point',
            coordinates: [g.lng, g.lat],
          },
          startingPrice: g.startingPrice,
          priceUnit: g.priceUnit,
          priceLabel: g.priceLabel,
          plans: g.plans,
          amenities: g.amenities,
          openingHours: g.openingHours,
          is24Hours: g.is24Hours,
          tags: g.tags,
          website: g.website,
          contact: g.contact,
          thumbnailUrl: g.thumbnailUrl,
          coverImageUrl: g.coverImageUrl,
          gallery: g.gallery,
          ownerId: g.assignToDemoOwner ? ownerId : null,
          status: g.status,
          verified: g.verified,
          ratingAvg: g.seedRatingAvg,
          reviewsCount: g.seedReviewsCount,
        },
      },
      { upsert: true, new: true }
    );
    gymIdBySlug.set(g.slug, doc._id);
  }

  // Seed realistic sample reviews across several gyms
  const reviewDefs = [
    {
      slug: 'jetts-central-nakhon-pathom',
      userId: demoUserId,
      rating: 5,
      comment:
        'Super convenient inside Central Nakhon Pathom and open 24/7. Clean showers and modern Matrix equipment.',
    },
    {
      slug: 'jetts-central-nakhon-pathom',
      userId: pimId,
      rating: 4,
      comment:
        'Great late-night vibe after 9 PM. Peak hour around 6 PM gets busy but staff keep everything spotless.',
    },
    {
      slug: 'jetts-central-nakhon-pathom',
      userId: kitId,
      rating: 5,
      comment: 'Best 24-hour branch in Mueang Nakhon Pathom. Good racks and strong AC.',
    },
    {
      slug: 'baam-fitness-nakhon-pathom',
      userId: demoUserId,
      rating: 5,
      comment:
        'Friendly trainers and huge free-weight section for under 1,000 THB/month. Unbeatable value!',
    },
    {
      slug: 'baam-fitness-nakhon-pathom',
      userId: kitId,
      rating: 4,
      comment: 'Lots of machines and zero intimidation. Easy parking right outside.',
    },
    {
      slug: 'goods-gym-nakhon-pathom',
      userId: pimId,
      rating: 5,
      comment:
        'Clean, bright, and motivating! Love the group classes in the evening.',
    },
    {
      slug: 'goods-gym-nakhon-pathom',
      userId: kitId,
      rating: 5,
      comment: 'Well-maintained equipment and spotless locker rooms.',
    },
    {
      slug: 'kaofangz-fit-camp-garage-gym',
      userId: pimId,
      rating: 5,
      comment:
        'Awesome garage-style functional training atmosphere. Only 150 THB drop-in!',
    },
    {
      slug: 'me-fitness-salaya',
      userId: kitId,
      rating: 5,
      comment:
        'Massive gym floor in Salaya with hundreds of parking spots. Great for serious lifting.',
    },
    {
      slug: 'kotr-fit-gym-salaya',
      userId: kitId,
      rating: 5,
      comment:
        'Proper hardcore powerlifting vibe in Salaya. Heavy dumbbells and solid benches.',
    },
    {
      slug: 'fitness-21-tawarawadee',
      userId: pimId,
      rating: 4,
      comment:
        'Good affordable monthly option on Tawarawadee Rd with cool AC and clean showers.',
    },
    {
      slug: 'fit-and-co-fitness-center',
      userId: pimId,
      rating: 5,
      comment:
        'Modern machines and super helpful staff in Nakhon Chai Si.',
    },
  ];

  const reviewedSlugs = new Set<string>();
  for (const rev of reviewDefs) {
    const gymId = gymIdBySlug.get(rev.slug);
    if (!gymId) continue;
    reviewedSlugs.add(rev.slug);
    await Review.findOneAndUpdate(
      { gymId, userId: rev.userId },
      {
        $setOnInsert: {
          gymId,
          userId: rev.userId,
          rating: rev.rating,
          comment: rev.comment,
        },
      },
      { upsert: true, new: true }
    );
  }

  // Recalculate ratingAvg and reviewsCount via Aggregation Pipeline for gyms that have reviews
  for (const slug of reviewedSlugs) {
    const gymId = gymIdBySlug.get(slug);
    if (gymId) {
      await recalculateGymRating(gymId);
    }
  }

  // Seed 3 favorites for demo user
  const favoriteSlugs = [
    'jetts-central-nakhon-pathom',
    'goods-gym-nakhon-pathom',
    'me-fitness-salaya',
  ];
  for (const slug of favoriteSlugs) {
    const gymId = gymIdBySlug.get(slug);
    if (!gymId) continue;
    await Favorite.findOneAndUpdate(
      { userId: demoUserId, gymId },
      { $setOnInsert: { userId: demoUserId, gymId } },
      { upsert: true, new: true }
    );
  }

  // Seed 14 TrialBookings spread across the last 14 days for rich analytics charts
  const bookingDefs: Array<{
    bookingCode: string;
    slug: string;
    userId: mongoose.Types.ObjectId | null;
    guestName: string;
    guestEmail: string;
    guestPhone: string;
    planName: string;
    preferredDate: string;
    timeSlot: string;
    status: BookingStatus;
    notes?: string;
    createdDaysAgo: number;
    checkedInDaysAgo?: number;
  }> = [
    {
      bookingCode: 'NF-100101',
      slug: 'jetts-central-nakhon-pathom',
      userId: demoUserId,
      guestName: 'Napat Member',
      guestEmail: 'user@nakhonfit.demo',
      guestPhone: '081 234 5678',
      planName: 'Monthly',
      preferredDate: formatDateOffset(2),
      timeSlot: '18:00 - 19:00',
      status: 'CONFIRMED',
      notes: 'Interested in 24/7 all-club membership.',
      createdDaysAgo: 1,
    },
    {
      bookingCode: 'NF-100102',
      slug: 'baam-fitness-nakhon-pathom',
      userId: demoUserId,
      guestName: 'Napat Member',
      guestEmail: 'user@nakhonfit.demo',
      guestPhone: '081 234 5678',
      planName: 'Starting Monthly',
      preferredDate: formatDateOffset(-2),
      timeSlot: '10:00 - 11:00',
      status: 'CHECKED_IN',
      createdDaysAgo: 4,
      checkedInDaysAgo: 2,
    },
    {
      bookingCode: 'NF-100103',
      slug: 'goods-gym-nakhon-pathom',
      userId: null,
      guestName: 'Arisa Wong',
      guestEmail: 'arisa.wong@example.com',
      guestPhone: '089 321 4455',
      planName: 'Monthly',
      preferredDate: formatDateOffset(1),
      timeSlot: '17:00 - 18:00',
      status: 'PENDING',
      notes: 'Would like to try a group cardio class.',
      createdDaysAgo: 0,
    },
    {
      bookingCode: 'NF-100104',
      slug: 'jetts-central-nakhon-pathom',
      userId: pimId,
      guestName: 'Pimchanok Runner',
      guestEmail: 'pim@nakhonfit.demo',
      guestPhone: '089 111 2233',
      planName: 'Monthly',
      preferredDate: formatDateOffset(-5),
      timeSlot: '20:00 - 21:00',
      status: 'CHECKED_IN',
      createdDaysAgo: 6,
      checkedInDaysAgo: 5,
    },
    {
      bookingCode: 'NF-100105',
      slug: 'jetts-central-nakhon-pathom',
      userId: null,
      guestName: 'Tanawat S.',
      guestEmail: 'tanawat@example.com',
      guestPhone: '084 777 1212',
      planName: 'Monthly',
      preferredDate: formatDateOffset(3),
      timeSlot: '07:00 - 08:00',
      status: 'PENDING',
      createdDaysAgo: 1,
    },
    {
      bookingCode: 'NF-100106',
      slug: 'baam-fitness-nakhon-pathom',
      userId: kitId,
      guestName: 'Kittipong Lifter',
      guestEmail: 'kit@nakhonfit.demo',
      guestPhone: '082 444 5566',
      planName: 'Starting Monthly',
      preferredDate: formatDateOffset(-8),
      timeSlot: '16:00 - 17:00',
      status: 'CHECKED_IN',
      createdDaysAgo: 9,
      checkedInDaysAgo: 8,
    },
    {
      bookingCode: 'NF-100107',
      slug: 'goods-gym-nakhon-pathom',
      userId: null,
      guestName: 'Chatchai P.',
      guestEmail: 'chatchai@example.com',
      guestPhone: '086 909 0808',
      planName: 'Monthly',
      preferredDate: formatDateOffset(-1),
      timeSlot: '19:00 - 20:00',
      status: 'CANCELLED',
      notes: 'Rescheduling to next week.',
      createdDaysAgo: 3,
    },
    {
      bookingCode: 'NF-100108',
      slug: 'me-fitness-salaya',
      userId: null,
      guestName: 'Wei Chen',
      guestEmail: 'weichen@example.com',
      guestPhone: '091 222 3344',
      planName: 'Monthly',
      preferredDate: formatDateOffset(-10),
      timeSlot: '14:00 - 15:00',
      status: 'CHECKED_IN',
      createdDaysAgo: 12,
      checkedInDaysAgo: 10,
    },
    {
      bookingCode: 'NF-100109',
      slug: 'kaofangz-fit-camp-garage-gym',
      userId: pimId,
      guestName: 'Pimchanok Runner',
      guestEmail: 'pim@nakhonfit.demo',
      guestPhone: '089 111 2233',
      planName: 'Per Visit',
      preferredDate: formatDateOffset(-4),
      timeSlot: '09:00 - 10:00',
      status: 'CHECKED_IN',
      createdDaysAgo: 5,
      checkedInDaysAgo: 4,
    },
    {
      bookingCode: 'NF-100110',
      slug: 'jetts-the-fourth-sai-4',
      userId: null,
      guestName: 'Siriporn K.',
      guestEmail: 'siriporn@example.com',
      guestPhone: '085 654 3210',
      planName: 'Monthly',
      preferredDate: formatDateOffset(2),
      timeSlot: '18:00 - 19:00',
      status: 'CONFIRMED',
      createdDaysAgo: 2,
    },
    {
      bookingCode: 'NF-100111',
      slug: 'baam-fitness-nakhon-pathom',
      userId: null,
      guestName: 'Niran B.',
      guestEmail: 'niran@example.com',
      guestPhone: '092 888 7766',
      planName: 'Starting Monthly',
      preferredDate: formatDateOffset(1),
      timeSlot: '11:00 - 12:00',
      status: 'CONFIRMED',
      createdDaysAgo: 2,
    },
    {
      bookingCode: 'NF-100112',
      slug: 'health-club-fitness-nakhon-chai-si',
      userId: null,
      guestName: 'Pranee L.',
      guestEmail: 'pranee@example.com',
      guestPhone: '083 555 4433',
      planName: 'Monthly',
      preferredDate: formatDateOffset(-11),
      timeSlot: '08:00 - 09:00',
      status: 'CHECKED_IN',
      createdDaysAgo: 13,
      checkedInDaysAgo: 11,
    },
    {
      bookingCode: 'NF-100113',
      slug: 'kotr-fit-gym-salaya',
      userId: kitId,
      guestName: 'Kittipong Lifter',
      guestEmail: 'kit@nakhonfit.demo',
      guestPhone: '082 444 5566',
      planName: 'Monthly',
      preferredDate: formatDateOffset(4),
      timeSlot: '19:00 - 20:00',
      status: 'PENDING',
      createdDaysAgo: 0,
    },
    {
      bookingCode: 'NF-100114',
      slug: 'goods-gym-nakhon-pathom',
      userId: null,
      guestName: 'Mayuree T.',
      guestEmail: 'mayuree@example.com',
      guestPhone: '087 123 9876',
      planName: 'Monthly',
      preferredDate: formatDateOffset(-6),
      timeSlot: '17:00 - 18:00',
      status: 'CONFIRMED',
      createdDaysAgo: 7,
    },
  ];

  for (const b of bookingDefs) {
    const gymId = gymIdBySlug.get(b.slug);
    if (!gymId) continue;

    const existing = await TrialBooking.findOne({ bookingCode: b.bookingCode });
    if (!existing) {
      await TrialBooking.create({
        bookingCode: b.bookingCode,
        gymId,
        userId: b.userId,
        guestName: b.guestName,
        guestEmail: b.guestEmail,
        guestPhone: b.guestPhone,
        planName: b.planName,
        preferredDate: b.preferredDate,
        timeSlot: b.timeSlot,
        notes: b.notes ?? '',
        status: b.status,
        checkedInAt:
          b.checkedInDaysAgo !== undefined ? daysAgo(b.checkedInDaysAgo) : null,
        createdAt: daysAgo(b.createdDaysAgo),
        updatedAt: daysAgo(b.createdDaysAgo),
      });
    }
  }

  return {
    users: await User.countDocuments(),
    gyms: await Gym.countDocuments(),
    reviews: await Review.countDocuments(),
    favorites: await Favorite.countDocuments(),
    bookings: await TrialBooking.countDocuments(),
  };
}
