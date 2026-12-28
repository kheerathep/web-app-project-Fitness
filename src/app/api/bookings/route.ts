import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { Gym, TrialBooking } from '@/lib/db/models';
import { auth } from '@/lib/auth/auth';
import { AuthError, handleApiError, requireAuth, requireRole } from '@/lib/auth/rbac';
import { bookingQuerySchema, createBookingSchema } from '@/lib/validators/booking';
import {
  generateBookingQrDataUrl,
  generateUniqueBookingCode,
} from '@/lib/services/booking-code';
import { checkRateLimit, getClientIp } from '@/lib/services/rate-limit';
import {
  escapeRegex,
  serializeBooking,
  type SerializedBookingInput,
} from '@/lib/services/serializers';

const BOOKING_RATE_LIMIT = 10;
const BOOKING_RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

async function findGymByIdOrSlug(idOrSlug: string) {
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    const byId = await Gym.findById(idOrSlug).lean();
    if (byId) return byId;
  }
  return Gym.findOne({ slug: idOrSlug.toLowerCase() }).lean();
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const limitResult = checkRateLimit(
      `booking:create:${ip}`,
      BOOKING_RATE_LIMIT,
      BOOKING_RATE_WINDOW_MS
    );

    if (!limitResult.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: 'Too many booking requests. Please wait a few minutes before trying again.',
          code: 'RATE_LIMITED',
        },
        {
          status: 429,
          headers: {
            'Retry-After': String(Math.max(1, Math.ceil((limitResult.resetAt - Date.now()) / 1000))),
          },
        }
      );
    }

    const body = await req.json();
    const parsed = createBookingSchema.parse(body);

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
          error: 'Trial bookings are only available for approved gyms',
          code: 'GYM_NOT_APPROVED',
        },
        { status: 400 }
      );
    }

    const session = await auth();
    const bookingCode = await generateUniqueBookingCode();

    const created = await TrialBooking.create({
      bookingCode,
      gymId: gym._id,
      userId: session?.user?.id ? new mongoose.Types.ObjectId(session.user.id) : null,
      guestName: parsed.guestName,
      guestEmail: parsed.guestEmail,
      guestPhone: parsed.guestPhone,
      planName: parsed.planName,
      preferredDate: parsed.preferredDate,
      timeSlot: parsed.timeSlot,
      notes: parsed.notes ?? '',
      status: 'PENDING',
    });

    const populated = await TrialBooking.findById(created._id)
      .populate('gymId', 'name slug thumbnailUrl address contact')
      .lean();

    const qrDataUrl = await generateBookingQrDataUrl(bookingCode);

    return NextResponse.json(
      {
        success: true,
        data: {
          booking: serializeBooking(
            (populated ?? created.toObject()) as unknown as SerializedBookingInput
          ),
          qrDataUrl,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const sp = url.searchParams;
    const view = sp.get('view')?.trim() || 'mine';

    const rawParams: Record<string, string> = {};
    sp.forEach((value, key) => {
      if (key === 'view') return;
      if (value !== '') rawParams[key] = value;
    });
    const query = bookingQuerySchema.parse(rawParams);

    await connectDB();

    const filter: Record<string, unknown> = {};

    if (view === 'partner') {
      const user = await requireRole(['GYM_OWNER', 'ADMIN']);
      const ownedGyms = await Gym.find({
        ownerId: new mongoose.Types.ObjectId(user.id),
      })
        .select('_id')
        .lean();

      const ownedGymIds = ownedGyms.map((g) => g._id);
      const ownedIdStrings = new Set(ownedGymIds.map((id) => id.toString()));

      if (query.gymId) {
        if (!mongoose.Types.ObjectId.isValid(query.gymId)) {
          return NextResponse.json(
            { success: false, error: 'Invalid gym ID', code: 'INVALID_ID' },
            { status: 400 }
          );
        }
        if (!ownedIdStrings.has(query.gymId) && user.role !== 'ADMIN') {
          throw new AuthError('You do not own this gym listing', 403, 'FORBIDDEN');
        }
        filter.gymId = new mongoose.Types.ObjectId(query.gymId);
      } else {
        filter.gymId = { $in: ownedGymIds };
      }
    } else if (view === 'all') {
      await requireRole(['ADMIN']);
      if (query.gymId) {
        if (!mongoose.Types.ObjectId.isValid(query.gymId)) {
          return NextResponse.json(
            { success: false, error: 'Invalid gym ID', code: 'INVALID_ID' },
            { status: 400 }
          );
        }
        filter.gymId = new mongoose.Types.ObjectId(query.gymId);
      }
    } else {
      const user = await requireAuth();
      filter.userId = new mongoose.Types.ObjectId(user.id);
      if (query.gymId && mongoose.Types.ObjectId.isValid(query.gymId)) {
        filter.gymId = new mongoose.Types.ObjectId(query.gymId);
      }
    }

    if (query.status) {
      filter.status = query.status;
    }

    if (query.q) {
      const rx = { $regex: escapeRegex(query.q), $options: 'i' };
      filter.$or = [
        { bookingCode: rx },
        { guestName: rx },
        { guestEmail: rx },
        { guestPhone: rx },
      ];
    }

    const skip = (query.page - 1) * query.limit;

    const [docs, total] = await Promise.all([
      TrialBooking.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(query.limit)
        .populate('gymId', 'name slug thumbnailUrl address contact')
        .lean(),
      TrialBooking.countDocuments(filter),
    ]);

    const bookings = (docs as unknown as SerializedBookingInput[]).map((doc) =>
      serializeBooking(doc)
    );

    return NextResponse.json({
      success: true,
      data: bookings,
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
