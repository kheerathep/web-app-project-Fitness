import { NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db/mongoose';
import { User } from '@/lib/db/models';
import { handleApiError, requireRole } from '@/lib/auth/rbac';
import {
  escapeRegex,
  serializeUser,
  type SerializedUserInput,
} from '@/lib/services/serializers';

const listUsersQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  role: z.enum(['USER', 'GYM_OWNER', 'ADMIN']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export async function GET(req: Request) {
  try {
    await requireRole(['ADMIN']);

    const url = new URL(req.url);
    const rawParams: Record<string, string> = {};
    url.searchParams.forEach((value, key) => {
      if (value !== '') rawParams[key] = value;
    });
    const query = listUsersQuerySchema.parse(rawParams);

    await connectDB();

    const filter: Record<string, unknown> = {};
    if (query.role) {
      filter.role = query.role;
    }
    if (query.q) {
      const rx = { $regex: escapeRegex(query.q), $options: 'i' };
      filter.$or = [{ name: rx }, { email: rx }, { phone: rx }];
    }

    const skip = (query.page - 1) * query.limit;

    const [docs, total] = await Promise.all([
      User.find(filter)
        .select('-passwordHash')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(query.limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    return NextResponse.json({
      success: true,
      data: (docs as unknown as SerializedUserInput[]).map(serializeUser),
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
