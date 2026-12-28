import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { Gym, Review, TrialBooking } from '@/lib/db/models';
import { handleApiError, requireRole } from '@/lib/auth/rbac';
import type {
  PartnerAnalyticsDTO,
  StatusCountPoint,
  TimeSeriesPoint,
} from '@/types/domain';

const ALL_STATUSES = ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'CANCELLED'] as const;

function buildLastNDaysKeys(days: number): string[] {
  const keys: string[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setUTCHours(0, 0, 0, 0);
    d.setUTCDate(d.getUTCDate() - i);
    keys.push(d.toISOString().slice(0, 10));
  }
  return keys;
}

export async function GET() {
  try {
    const user = await requireRole(['GYM_OWNER', 'ADMIN']);
    await connectDB();

    const ownerObjectId = new mongoose.Types.ObjectId(user.id);
    const ownedGyms = await Gym.find({ ownerId: ownerObjectId })
      .select('slug name district status ratingAvg reviewsCount')
      .lean();

    const dateKeys = buildLastNDaysKeys(14);
    const startDate = new Date(`${dateKeys[0]}T00:00:00.000Z`);

    if (ownedGyms.length === 0) {
      const emptyPayload: PartnerAnalyticsDTO = {
        totals: {
          myGyms: 0,
          approvedGyms: 0,
          pendingGyms: 0,
          bookings: 0,
          pendingBookings: 0,
          confirmedBookings: 0,
          checkedInBookings: 0,
          reviews: 0,
          avgRating: 0,
        },
        bookingsByStatus: ALL_STATUSES.map((status) => ({ status, count: 0 })),
        bookingsTrend: dateKeys.map((date) => ({ date, count: 0, checkedIn: 0 })),
        gymPerformance: [],
      };
      return NextResponse.json({ success: true, data: emptyPayload });
    }

    const gymIds = ownedGyms.map((g) => g._id);

    const [bookingsStatusAgg, bookingsTrendAgg, bookingsByGymAgg, reviewsCount] =
      await Promise.all([
        TrialBooking.aggregate<{ _id: string; count: number }>([
          { $match: { gymId: { $in: gymIds } } },
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]),
        TrialBooking.aggregate<{ _id: string; count: number; checkedIn: number }>([
          { $match: { gymId: { $in: gymIds }, createdAt: { $gte: startDate } } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
              count: { $sum: 1 },
              checkedIn: {
                $sum: { $cond: [{ $eq: ['$status', 'CHECKED_IN'] }, 1, 0] },
              },
            },
          },
          { $sort: { _id: 1 } },
        ]),
        TrialBooking.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
          { $match: { gymId: { $in: gymIds } } },
          { $group: { _id: '$gymId', count: { $sum: 1 } } },
        ]),
        Review.countDocuments({ gymId: { $in: gymIds } }),
      ]);

    const statusMap = new Map(bookingsStatusAgg.map((r) => [r._id, r.count]));
    const bookingsByStatus: StatusCountPoint[] = ALL_STATUSES.map((status) => ({
      status,
      count: statusMap.get(status) ?? 0,
    }));

    const pendingBookings = statusMap.get('PENDING') ?? 0;
    const confirmedBookings = statusMap.get('CONFIRMED') ?? 0;
    const checkedInBookings = statusMap.get('CHECKED_IN') ?? 0;
    const bookings = bookingsByStatus.reduce((sum, item) => sum + item.count, 0);

    const trendMap = new Map(bookingsTrendAgg.map((r) => [r._id, r]));
    const bookingsTrend: TimeSeriesPoint[] = dateKeys.map((date) => {
      const point = trendMap.get(date);
      return {
        date,
        count: point?.count ?? 0,
        checkedIn: point?.checkedIn ?? 0,
      };
    });

    const bookingsCountByGym = new Map(
      bookingsByGymAgg.map((row) => [row._id.toString(), row.count])
    );

    const ratedGyms = ownedGyms.filter((g) => (g.reviewsCount ?? 0) > 0);
    const avgRating =
      ratedGyms.length > 0
        ? Math.round(
            (ratedGyms.reduce((sum, g) => sum + (g.ratingAvg ?? 0), 0) /
              ratedGyms.length) *
              10
          ) / 10
        : 0;

    const gymPerformance = ownedGyms
      .map((g) => ({
        id: g._id.toString(),
        slug: g.slug,
        name: g.name,
        district: g.district,
        bookingsCount: bookingsCountByGym.get(g._id.toString()) ?? 0,
        reviewsCount: g.reviewsCount ?? 0,
        ratingAvg: g.ratingAvg ?? 0,
      }))
      .sort((a, b) => b.bookingsCount - a.bookingsCount || b.ratingAvg - a.ratingAvg);

    const payload: PartnerAnalyticsDTO = {
      totals: {
        myGyms: ownedGyms.length,
        approvedGyms: ownedGyms.filter((g) => g.status === 'APPROVED').length,
        pendingGyms: ownedGyms.filter((g) => g.status === 'PENDING').length,
        bookings,
        pendingBookings,
        confirmedBookings,
        checkedInBookings,
        reviews: reviewsCount,
        avgRating,
      },
      bookingsByStatus,
      bookingsTrend,
      gymPerformance,
    };

    return NextResponse.json({
      success: true,
      data: payload,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
