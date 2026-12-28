import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { Gym, Review } from '@/lib/db/models';
import { auth } from '@/lib/auth/auth';
import { handleApiError, requireAuth } from '@/lib/auth/rbac';
import { createReviewSchema } from '@/lib/validators/review';
import { getRatingBreakdown, recalculateGymRating } from '@/lib/services/rating';
import { serializeReview, type SerializedReviewInput } from '@/lib/services/serializers';

async function findGymByIdOrSlug(idOrSlug: string) {
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    const byId = await Gym.findById(idOrSlug).lean();
    if (byId) return byId;
  }
  return Gym.findOne({ slug: idOrSlug.toLowerCase() }).lean();
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await connectDB();

    const gym = await findGymByIdOrSlug(id);
    if (!gym) {
      return NextResponse.json(
        { success: false, error: 'Gym not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    const session = await auth();
    const userId = session?.user?.id;
    const userRole = session?.user?.role;

    if (gym.status !== 'APPROVED') {
      const isOwner = Boolean(userId && gym.ownerId?.toString() === userId);
      const isAdmin = userRole === 'ADMIN';
      if (!isOwner && !isAdmin) {
        return NextResponse.json(
          { success: false, error: 'Gym not found', code: 'NOT_FOUND' },
          { status: 404 }
        );
      }
    }

    const [docs, ratingBreakdown] = await Promise.all([
      Review.find({ gymId: gym._id })
        .sort({ createdAt: -1 })
        .populate('userId', 'name avatar')
        .lean(),
      getRatingBreakdown(gym._id),
    ]);

    const reviews = (docs as unknown as SerializedReviewInput[]).map(serializeReview);
    const userReview = userId ? reviews.find((r) => r.userId === userId) ?? null : null;

    return NextResponse.json({
      success: true,
      data: {
        reviews,
        ratingBreakdown,
        userReview,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await requireAuth();
    const body = await req.json();
    const parsed = createReviewSchema.parse(body);

    await connectDB();

    const gym = await findGymByIdOrSlug(id);
    if (!gym) {
      return NextResponse.json(
        { success: false, error: 'Gym not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    if (gym.status !== 'APPROVED') {
      return NextResponse.json(
        {
          success: false,
          error: 'Reviews can only be submitted for approved gyms',
          code: 'GYM_NOT_APPROVED',
        },
        { status: 400 }
      );
    }

    const userObjectId = new mongoose.Types.ObjectId(user.id);
    const existing = await Review.findOne({ gymId: gym._id, userId: userObjectId });
    const isCreate = !existing;

    const saved = await Review.findOneAndUpdate(
      { gymId: gym._id, userId: userObjectId },
      {
        $set: {
          rating: parsed.rating,
          comment: parsed.comment,
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
      }
    )
      .populate('userId', 'name avatar')
      .lean();

    await recalculateGymRating(gym._id);

    return NextResponse.json(
      {
        success: true,
        data: serializeReview(saved as unknown as SerializedReviewInput),
      },
      { status: isCreate ? 201 : 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
