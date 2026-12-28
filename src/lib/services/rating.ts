import mongoose from 'mongoose';
import { Gym, Review } from '@/lib/db/models';
import type { RatingBreakdown } from '@/types/domain';

function toObjectId(gymId: mongoose.Types.ObjectId | string): mongoose.Types.ObjectId {
  return typeof gymId === 'string' ? new mongoose.Types.ObjectId(gymId) : gymId;
}

/**
 * Recalculate and persist a gym's average rating and review count using MongoDB Aggregation Pipeline.
 */
export async function recalculateGymRating(
  gymId: mongoose.Types.ObjectId | string
): Promise<{ ratingAvg: number; reviewsCount: number }> {
  const objectId = toObjectId(gymId);

  const agg = await Review.aggregate<{ _id: null; avg: number; count: number }>([
    { $match: { gymId: objectId } },
    {
      $group: {
        _id: null,
        avg: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  const ratingAvg = agg.length > 0 ? Math.round(agg[0].avg * 10) / 10 : 0;
  const reviewsCount = agg.length > 0 ? agg[0].count : 0;

  await Gym.updateOne(
    { _id: objectId },
    {
      $set: {
        ratingAvg,
        reviewsCount,
      },
    }
  );

  return { ratingAvg, reviewsCount };
}

/**
 * Compute per-star rating breakdown, total reviews, and average rating using MongoDB Aggregation Pipeline.
 */
export async function getRatingBreakdown(
  gymId: mongoose.Types.ObjectId | string
): Promise<RatingBreakdown> {
  const objectId = toObjectId(gymId);

  const rows = await Review.aggregate<{ _id: number; count: number }>([
    { $match: { gymId: objectId } },
    {
      $group: {
        _id: '$rating',
        count: { $sum: 1 },
      },
    },
  ]);

  const breakdown: RatingBreakdown = {
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
    total: 0,
    average: 0,
  };

  let weightedSum = 0;
  for (const row of rows) {
    const star = Math.round(row._id);
    if (star >= 1 && star <= 5) {
      const key = star as 1 | 2 | 3 | 4 | 5;
      breakdown[key] = row.count;
      breakdown.total += row.count;
      weightedSum += star * row.count;
    }
  }

  breakdown.average =
    breakdown.total > 0 ? Math.round((weightedSum / breakdown.total) * 10) / 10 : 0;

  return breakdown;
}
