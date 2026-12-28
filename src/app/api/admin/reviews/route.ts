import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db/mongoose';
import { Review } from '@/lib/db/models';
import { handleApiError, requireRole } from '@/lib/auth/rbac';
import { serializeReview, type SerializedReviewInput } from '@/lib/services/serializers';
import type { LocalizedString, ReviewDTO } from '@/types/domain';

const listReviewsQuerySchema = z.object({
  gymId: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

interface PopulatedReviewGym {
  _id: { toString(): string };
  name?: LocalizedString;
  slug?: string;
}

export async function GET(req: Request) {
  try {
    await requireRole(['ADMIN']);

    const url = new URL(req.url);
    const rawParams: Record<string, string> = {};
    url.searchParams.forEach((value, key) => {
      if (value !== '') rawParams[key] = value;
    });
    const query = listReviewsQuerySchema.parse(rawParams);

    await connectDB();

    const filter: Record<string, unknown> = {};
    if (query.gymId) {
      if (!mongoose.Types.ObjectId.isValid(query.gymId)) {
        return NextResponse.json(
          { success: false, error: 'Invalid gym ID', code: 'INVALID_ID' },
          { status: 400 }
        );
      }
      filter.gymId = new mongoose.Types.ObjectId(query.gymId);
    }

    const skip = (query.page - 1) * query.limit;

    const [docs, total] = await Promise.all([
      Review.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(query.limit)
        .populate('userId', 'name avatar')
        .populate('gymId', 'name slug')
        .lean(),
      Review.countDocuments(filter),
    ]);

    const data: Array<ReviewDTO & { gymName?: LocalizedString; gymSlug?: string }> = docs.map(
      (doc) => {
        const base = serializeReview(doc as unknown as SerializedReviewInput);
        const gymObj = doc.gymId as unknown as PopulatedReviewGym | null;
        return {
          ...base,
          ...(gymObj?.name ? { gymName: { ...gymObj.name } } : {}),
          ...(gymObj?.slug ? { gymSlug: gymObj.slug } : {}),
        };
      }
    );

    return NextResponse.json({
      success: true,
      data,
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
