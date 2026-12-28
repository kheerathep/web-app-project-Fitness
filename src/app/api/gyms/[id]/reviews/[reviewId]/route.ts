import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { Gym, Review } from '@/lib/db/models';
import { AuthError, handleApiError, requireAuth } from '@/lib/auth/rbac';
import { recalculateGymRating } from '@/lib/services/rating';

async function findGymByIdOrSlug(idOrSlug: string) {
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    const byId = await Gym.findById(idOrSlug).lean();
    if (byId) return byId;
  }
  return Gym.findOne({ slug: idOrSlug.toLowerCase() }).lean();
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string; reviewId: string }> }
) {
  try {
    const { id, reviewId } = await context.params;
    const user = await requireAuth();

    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid review ID', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    await connectDB();

    const gym = await findGymByIdOrSlug(id);
    if (!gym) {
      return NextResponse.json(
        { success: false, error: 'Gym not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    const review = await Review.findOne({ _id: reviewId, gymId: gym._id });
    if (!review) {
      return NextResponse.json(
        { success: false, error: 'Review not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    const isAuthor = review.userId.toString() === user.id;
    const isAdmin = user.role === 'ADMIN';
    if (!isAuthor && !isAdmin) {
      throw new AuthError('You can only delete your own review', 403, 'FORBIDDEN');
    }

    await Review.deleteOne({ _id: review._id });
    await recalculateGymRating(gym._id);

    return NextResponse.json({
      success: true,
      data: {
        id: review._id.toString(),
        deleted: true,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
