import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db/mongoose';
import { User } from '@/lib/db/models';
import { registerSchema } from '@/lib/validators/auth';
import { handleApiError } from '@/lib/auth/rbac';

// Lightweight in-memory rate limiter per IP (10 registrations / 15 min)
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX = 10;
const ipHits = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || entry.resetAt <= now) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX) return false;
  entry.count += 1;
  return true;
}

export async function POST(req: Request) {
  try {
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      'unknown';

    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Too many registration attempts. Please try again later.',
          code: 'RATE_LIMITED',
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = registerSchema.parse(body);

    await connectDB();

    const existing = await User.findOne({ email: parsed.email });
    if (existing) {
      return NextResponse.json(
        {
          success: false,
          error: 'An account with this email already exists',
          code: 'EMAIL_EXISTS',
        },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.password, 10);
    // Explicitly enforce that public registration can never grant ADMIN
    const safeRole = parsed.role === 'GYM_OWNER' ? 'GYM_OWNER' : 'USER';

    const user = await User.create({
      name: parsed.name,
      email: parsed.email,
      passwordHash,
      role: safeRole,
      provider: 'credentials',
      phone: parsed.phone,
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          provider: user.provider,
          phone: user.phone ?? null,
          avatar: user.avatar ?? null,
          createdAt: user.createdAt.toISOString(),
          updatedAt: user.updatedAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
