import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { TrialBooking } from '@/lib/db/models';
import { handleApiError } from '@/lib/auth/rbac';
import {
  generateBookingQrDataUrl,
  isValidBookingCode,
  normalizeBookingCode,
} from '@/lib/services/booking-code';
import { checkRateLimit, getClientIp } from '@/lib/services/rate-limit';
import { serializeBooking, type SerializedBookingInput } from '@/lib/services/serializers';
import type { GymDTO, LocalizedString } from '@/types/domain';

interface PopulatedTrackGym {
  _id: { toString(): string };
  slug: string;
  name: LocalizedString;
  address: LocalizedString;
  district: string;
  contact?: string;
  thumbnailUrl: string;
  location: { type: 'Point'; coordinates: [number, number] | number[] };
}

export async function GET(req: Request) {
  try {
    const ip = getClientIp(req);
    const limitResult = checkRateLimit(`booking:track:${ip}`, 30, 60 * 1000);
    if (!limitResult.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: 'Too many lookup requests. Please wait a moment.',
          code: 'RATE_LIMITED',
        },
        { status: 429 }
      );
    }

    const url = new URL(req.url);
    const rawCode = url.searchParams.get('code') ?? '';
    const code = normalizeBookingCode(rawCode);

    if (!code || !isValidBookingCode(code)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Please provide a valid booking code (format NF-XXXXXX).',
          code: 'INVALID_BOOKING_CODE',
        },
        { status: 400 }
      );
    }

    await connectDB();

    const doc = await TrialBooking.findOne({ bookingCode: code })
      .populate('gymId', 'name slug thumbnailUrl address contact district location')
      .lean();

    if (!doc) {
      return NextResponse.json(
        {
          success: false,
          error: 'Booking not found for this code.',
          code: 'NOT_FOUND',
        },
        { status: 404 }
      );
    }

    const qrDataUrl = await generateBookingQrDataUrl(code);
    const booking = serializeBooking(doc as unknown as SerializedBookingInput, {
      maskGuest: true,
    });

    let gym: Partial<GymDTO> | undefined;
    const rawGym = doc.gymId as unknown as PopulatedTrackGym | null;
    if (rawGym && typeof rawGym === 'object' && '_id' in rawGym && 'location' in rawGym) {
      const lng = Number(rawGym.location?.coordinates?.[0] ?? 0);
      const lat = Number(rawGym.location?.coordinates?.[1] ?? 0);
      gym = {
        id: rawGym._id.toString(),
        slug: rawGym.slug,
        name: { ...rawGym.name },
        address: { ...rawGym.address },
        district: rawGym.district,
        contact: rawGym.contact ?? '-',
        thumbnailUrl: rawGym.thumbnailUrl,
        location: {
          type: 'Point',
          coordinates: [lng, lat],
        },
        lat,
        lng,
      };
    }

    return NextResponse.json({
      success: true,
      data: {
        booking,
        qrDataUrl,
        ...(gym ? { gym } : {}),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
