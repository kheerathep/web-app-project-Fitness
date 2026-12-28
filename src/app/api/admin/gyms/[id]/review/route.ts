import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { Gym } from '@/lib/db/models';
import { handleApiError, requireRole } from '@/lib/auth/rbac';
import { gymModerationSchema } from '@/lib/validators/gym';
import { serializeGym, type SerializedGymInput } from '@/lib/services/serializers';

async function findGymByIdOrSlug(idOrSlug: string) {
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    const byId = await Gym.findById(idOrSlug);
    if (byId) return byId;
  }
  return Gym.findOne({ slug: idOrSlug.toLowerCase() });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await requireRole(['ADMIN']);

    const body = await req.json();
    const parsed = gymModerationSchema.parse(body);

    await connectDB();

    const gym = await findGymByIdOrSlug(id);
    if (!gym) {
      return NextResponse.json(
        { success: false, error: 'Gym not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    gym.status = parsed.status;
    if (parsed.status === 'APPROVED') {
      gym.verified = parsed.verified ?? true;
      gym.rejectionReason = null;
    } else if (parsed.status === 'REJECTED') {
      gym.verified = false;
      gym.rejectionReason =
        parsed.rejectionReason?.trim() || 'Does not meet listing guidelines';
    } else {
      gym.verified = parsed.verified ?? false;
      gym.rejectionReason = parsed.rejectionReason ?? null;
    }

    await gym.save();

    return NextResponse.json({
      success: true,
      data: serializeGym(gym.toObject() as unknown as SerializedGymInput),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
