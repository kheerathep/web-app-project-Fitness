import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { Gym, TrialBooking } from '@/lib/db/models';
import {
  assertGymOwnership,
  AuthError,
  handleApiError,
  requireAuth,
} from '@/lib/auth/rbac';
import {
  canTransitionBookingStatus,
  updateBookingStatusSchema,
} from '@/lib/validators/booking';
import { serializeBooking, type SerializedBookingInput } from '@/lib/services/serializers';

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await requireAuth();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid booking ID', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const body = await req.json();
    const parsed = updateBookingStatusSchema.parse(body);

    await connectDB();

    const booking = await TrialBooking.findById(id);
    if (!booking) {
      return NextResponse.json(
        { success: false, error: 'Booking not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    const gym = await Gym.findById(booking.gymId).select('ownerId').lean();
    if (!gym) {
      return NextResponse.json(
        { success: false, error: 'Associated gym not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    const isBookingOwner = Boolean(booking.userId && booking.userId.toString() === user.id);

    if (user.role === 'ADMIN') {
      // Admin may perform any valid status transition
    } else if (user.role === 'GYM_OWNER') {
      const isCancellingOwnBooking = isBookingOwner && parsed.status === 'CANCELLED';
      if (!isCancellingOwnBooking) {
        assertGymOwnership(gym, user);
      }
    } else {
      // USER may only cancel their own booking
      if (!isBookingOwner) {
        throw new AuthError('You do not have permission to update this booking', 403, 'FORBIDDEN');
      }
      if (parsed.status !== 'CANCELLED') {
        throw new AuthError('Members can only cancel their own bookings', 403, 'FORBIDDEN');
      }
    }

    if (!canTransitionBookingStatus(booking.status, parsed.status)) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot transition booking status from ${booking.status} to ${parsed.status}`,
          code: 'INVALID_STATUS_TRANSITION',
        },
        { status: 400 }
      );
    }

    booking.status = parsed.status;
    if (parsed.status === 'CHECKED_IN' && !booking.checkedInAt) {
      booking.checkedInAt = new Date();
    }

    await booking.save();

    const populated = await TrialBooking.findById(booking._id)
      .populate('gymId', 'name slug thumbnailUrl address contact')
      .lean();

    return NextResponse.json({
      success: true,
      data: serializeBooking(
        (populated ?? booking.toObject()) as unknown as SerializedBookingInput
      ),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
