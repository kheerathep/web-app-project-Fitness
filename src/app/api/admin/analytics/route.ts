import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { Favorite, Gym, Review, TrialBooking, User } from '@/lib/db/models';
import { handleApiError, requireRole } from '@/lib/auth/rbac';
import type {
  AnalyticsDTO,
  LocalizedString,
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
    await requireRole(['ADMIN']);
    await connectDB();

    const dateKeys = buildLastNDaysKeys(14);
    const startDate = new Date(`${dateKeys[0]}T00:00:00.000Z`);

    const [
      gymStatusAgg,
      userRoleAgg,
      reviewsCount,
      favoritesCount,
      ratingAgg,
      bookingsStatusAgg,
      bookingsTrendAgg,
      gymsByDistrictAgg,
      topGymsAgg,
    ] = await Promise.all([
      Gym.aggregate<{ _id: string; count: number }>([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      User.aggregate<{ _id: string; count: number }>([
        { $group: { _id: '$role', count: { $sum: 1 } } },
      ]),
      Review.countDocuments(),
      Favorite.countDocuments(),
      Gym.aggregate<{ _id: null; avgRating: number }>([
        { $match: { status: 'APPROVED', reviewsCount: { $gt: 0 } } },
        { $group: { _id: null, avgRating: { $avg: '$ratingAvg' } } },
      ]),
      TrialBooking.aggregate<{ _id: string; count: number }>([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      TrialBooking.aggregate<{ _id: string; count: number; checkedIn: number }>([
        { $match: { createdAt: { $gte: startDate } } },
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
      Gym.aggregate<{
        _id: string;
        gyms: number;
        avgPrice: number;
        avgRating: number;
      }>([
        { $match: { status: 'APPROVED' } },
        {
          $group: {
            _id: '$district',
            gyms: { $sum: 1 },
            avgPrice: { $avg: '$startingPrice' },
            avgRating: { $avg: '$ratingAvg' },
          },
        },
        { $sort: { gyms: -1, _id: 1 } },
      ]),
      Gym.aggregate<{
        _id: { toString(): string };
        slug: string;
        name: LocalizedString;
        district: string;
        reviewsCount: number;
        ratingAvg: number;
        bookingsCount: number;
      }>([
        { $match: { status: 'APPROVED' } },
        {
          $lookup: {
            from: TrialBooking.collection.name,
            localField: '_id',
            foreignField: 'gymId',
            as: 'bookings',
          },
        },
        {
          $project: {
            slug: 1,
            name: 1,
            district: 1,
            reviewsCount: 1,
            ratingAvg: 1,
            bookingsCount: { $size: '$bookings' },
          },
        },
        { $sort: { bookingsCount: -1, ratingAvg: -1, reviewsCount: -1 } },
        { $limit: 8 },
      ]),
    ]);

    const gymStatusMap = new Map(gymStatusAgg.map((r) => [r._id, r.count]));
    const approvedGyms = gymStatusMap.get('APPROVED') ?? 0;
    const pendingGyms = gymStatusMap.get('PENDING') ?? 0;
    const rejectedGyms = gymStatusMap.get('REJECTED') ?? 0;
    const gyms = approvedGyms + pendingGyms + rejectedGyms;

    const userRoleMap = new Map(userRoleAgg.map((r) => [r._id, r.count]));
    const owners = userRoleMap.get('GYM_OWNER') ?? 0;
    const users = Array.from(userRoleMap.values()).reduce((sum, n) => sum + n, 0);

    const statusMap = new Map(bookingsStatusAgg.map((r) => [r._id, r.count]));
    const bookingsByStatus: StatusCountPoint[] = ALL_STATUSES.map((status) => ({
      status,
      count: statusMap.get(status) ?? 0,
    }));
    const bookings = bookingsByStatus.reduce((sum, item) => sum + item.count, 0);
    const checkedInBookings = statusMap.get('CHECKED_IN') ?? 0;

    const trendMap = new Map(bookingsTrendAgg.map((r) => [r._id, r]));
    const bookingsTrend: TimeSeriesPoint[] = dateKeys.map((date) => {
      const point = trendMap.get(date);
      return {
        date,
        count: point?.count ?? 0,
        checkedIn: point?.checkedIn ?? 0,
      };
    });

    const payload: AnalyticsDTO = {
      totals: {
        gyms,
        approvedGyms,
        pendingGyms,
        rejectedGyms,
        users,
        owners,
        reviews: reviewsCount,
        bookings,
        checkedInBookings,
        favorites: favoritesCount,
        avgRating: ratingAgg[0]?.avgRating
          ? Math.round(ratingAgg[0].avgRating * 10) / 10
          : 0,
      },
      bookingsByStatus,
      bookingsTrend,
      gymsByDistrict: gymsByDistrictAgg.map((d) => ({
        district: d._id,
        gyms: d.gyms,
        avgPrice: Math.round(d.avgPrice ?? 0),
        avgRating: Math.round((d.avgRating ?? 0) * 10) / 10,
      })),
      topGyms: topGymsAgg.map((g) => ({
        id: g._id.toString(),
        slug: g.slug,
        name: g.name,
        district: g.district,
        bookingsCount: g.bookingsCount,
        reviewsCount: g.reviewsCount ?? 0,
        ratingAvg: g.ratingAvg ?? 0,
      })),
    };

    return NextResponse.json({
      success: true,
      data: payload,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
