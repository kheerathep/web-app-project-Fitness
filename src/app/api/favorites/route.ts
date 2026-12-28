import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db/mongoose';
import { Favorite, Gym } from '@/lib/db/models';
import { handleApiError, requireAuth } from '@/lib/auth/rbac';
import { serializeGym, type SerializedGymInput } from '@/lib/services/serializers';

const toggleFavoriteSchema = z.object({
  gymId: z.string().trim().min(1, 'Gym ID is required'),
});

async function findGymByIdOrSlug(idOrSlug: string) {
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    const byId = await Gym.findById(idOrSlug).lean();
    if (byId) return byId;
  }
  return Gym.findOne({ slug: idOrSlug.toLowerCase() }).lean();
}

export async function GET() {
  try {
    const user = await requireAuth();
    await connectDB();

    const rows = await Favorite.find({ userId: new mongoose.Types.ObjectId(user.id) })
      .sort({ createdAt: -1 })
      .populate('gymId')
      .lean();

    const gyms = [];
    const gymIds: string[] = [];

    for (const row of rows) {
      const gymDoc = row.gymId as unknown as SerializedGymInput | null;
      if (!gymDoc || typeof gymDoc !== 'object' || !('_id' in gymDoc)) continue;
      if (
        gymDoc.status !== 'APPROVED' &&
        gymDoc.ownerId?.toString() !== user.id &&
        user.role !== 'ADMIN'
      ) {
        continue;
      }
      const serialized = serializeGym(gymDoc);
      gyms.push(serialized);
      gymIds.push(serialized.id);
    }

    return NextResponse.json({
      success: true,
      data: {
        gyms,
        gymIds,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const parsed = toggleFavoriteSchema.parse(body);

    await connectDB();

    const gym = await findGymByIdOrSlug(parsed.gymId);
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
          error: 'Only approved gyms can be favorited',
          code: 'GYM_NOT_APPROVED',
        },
        { status: 400 }
      );
    }

    const userObjectId = new mongoose.Types.ObjectId(user.id);
    const existing = await Favorite.findOne({
      userId: userObjectId,
      gymId: gym._id,
    });

    if (existing) {
      await Favorite.deleteOne({ _id: existing._id });
      return NextResponse.json({
        success: true,
        data: {
          favorited: false,
          gymId: gym._id.toString(),
        },
      });
    }

    await Favorite.create({
      userId: userObjectId,
      gymId: gym._id,
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          favorited: true,
          gymId: gym._id.toString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
