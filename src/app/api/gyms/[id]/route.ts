import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { Favorite, Gym, Review, TrialBooking } from '@/lib/db/models';
import { auth } from '@/lib/auth/auth';
import { assertGymOwnership, handleApiError, requireRole } from '@/lib/auth/rbac';
import { updateGymSchema } from '@/lib/validators/gym';
import { getRatingBreakdown } from '@/lib/services/rating';
import { serializeGym, type SerializedGymInput } from '@/lib/services/serializers';

async function findGymByIdOrSlug(idOrSlug: string) {
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    const byId = await Gym.findById(idOrSlug);
    if (byId) return byId;
  }
  return Gym.findOne({ slug: idOrSlug.toLowerCase() });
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

    const [ratingBreakdown, favExists] = await Promise.all([
      getRatingBreakdown(gym._id),
      userId
        ? Favorite.exists({
            userId: new mongoose.Types.ObjectId(userId),
            gymId: gym._id,
          })
        : Promise.resolve(null),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        gym: serializeGym(gym.toObject() as unknown as SerializedGymInput),
        ratingBreakdown,
        isFavorited: Boolean(favExists),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await requireRole(['GYM_OWNER', 'ADMIN']);

    await connectDB();
    const gym = await findGymByIdOrSlug(id);
    if (!gym) {
      return NextResponse.json(
        { success: false, error: 'Gym not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    assertGymOwnership(gym, user);

    const body = await req.json();
    const parsed = updateGymSchema.parse(body);

    const updateSet: Record<string, unknown> = {};

    if (parsed.name !== undefined) updateSet.name = parsed.name;
    if (parsed.slug !== undefined) updateSet.slug = parsed.slug;
    if (parsed.description !== undefined) updateSet.description = parsed.description;
    if (parsed.address !== undefined) updateSet.address = parsed.address;
    if (parsed.district !== undefined) updateSet.district = parsed.district;
    if (parsed.startingPrice !== undefined) updateSet.startingPrice = parsed.startingPrice;
    if (parsed.priceUnit !== undefined) updateSet.priceUnit = parsed.priceUnit;
    if (parsed.priceLabel !== undefined) updateSet.priceLabel = parsed.priceLabel;
    if (parsed.plans !== undefined) updateSet.plans = parsed.plans;
    if (parsed.amenities !== undefined) updateSet.amenities = parsed.amenities;
    if (parsed.openingHours !== undefined) updateSet.openingHours = parsed.openingHours;
    if (parsed.is24Hours !== undefined) updateSet.is24Hours = parsed.is24Hours;
    if (parsed.tags !== undefined) updateSet.tags = parsed.tags;
    if (parsed.website !== undefined) updateSet.website = parsed.website;
    if (parsed.contact !== undefined) updateSet.contact = parsed.contact;
    if (parsed.thumbnailUrl !== undefined) updateSet.thumbnailUrl = parsed.thumbnailUrl;
    if (parsed.coverImageUrl !== undefined) updateSet.coverImageUrl = parsed.coverImageUrl;
    if (parsed.gallery !== undefined) updateSet.gallery = parsed.gallery;

    if (parsed.lat !== undefined || parsed.lng !== undefined) {
      const currentCoords = gym.location.coordinates;
      const newLng = parsed.lng ?? currentCoords[0];
      const newLat = parsed.lat ?? currentCoords[1];
      updateSet.location = {
        type: 'Point',
        coordinates: [newLng, newLat],
      };
    }

    if (gym.status === 'REJECTED' && user.role === 'GYM_OWNER') {
      updateSet.status = 'PENDING';
      updateSet.rejectionReason = null;
    }

    const updated = await Gym.findByIdAndUpdate(
      gym._id,
      { $set: updateSet },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { success: false, error: 'Gym not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: serializeGym(updated as unknown as SerializedGymInput),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await requireRole(['GYM_OWNER', 'ADMIN']);

    await connectDB();
    const gym = await findGymByIdOrSlug(id);
    if (!gym) {
      return NextResponse.json(
        { success: false, error: 'Gym not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    assertGymOwnership(gym, user);

    await Promise.all([
      Review.deleteMany({ gymId: gym._id }),
      Favorite.deleteMany({ gymId: gym._id }),
      TrialBooking.deleteMany({ gymId: gym._id }),
    ]);
    await Gym.deleteOne({ _id: gym._id });

    return NextResponse.json({
      success: true,
      data: {
        id: gym._id.toString(),
        deleted: true,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
