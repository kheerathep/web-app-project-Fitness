import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { User } from '@/lib/db/models';
import { handleApiError, requireRole } from '@/lib/auth/rbac';
import { adminUpdateUserSchema } from '@/lib/validators/auth';
import { serializeUser, type SerializedUserInput } from '@/lib/services/serializers';

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const admin = await requireRole(['ADMIN']);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid user ID', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const body = await req.json();
    const parsed = adminUpdateUserSchema.parse(body);

    if (id === admin.id && parsed.role !== 'ADMIN') {
      return NextResponse.json(
        {
          success: false,
          error: 'You cannot demote your own administrator account',
          code: 'SELF_DEMOTION_BLOCKED',
        },
        { status: 400 }
      );
    }

    await connectDB();

    const updated = await User.findByIdAndUpdate(
      id,
      { $set: { role: parsed.role } },
      { new: true, runValidators: true }
    )
      .select('-passwordHash')
      .lean();

    if (!updated) {
      return NextResponse.json(
        { success: false, error: 'User not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: serializeUser(updated as unknown as SerializedUserInput),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
