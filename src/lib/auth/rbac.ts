import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { auth } from './auth';
import type { UserRole } from '@/types/domain';
import type { ApiErrorResponse } from '@/types/api';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  image?: string | null;
}

export class AuthError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 401, code = 'UNAUTHORIZED') {
    super(message);
    this.name = 'AuthError';
    this.status = status;
    this.code = code;
  }
}

export async function requireAuth(): Promise<AuthenticatedUser> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new AuthError('Authentication required', 401, 'UNAUTHORIZED');
  }
  return {
    id: session.user.id,
    email: session.user.email ?? '',
    name: session.user.name ?? 'Member',
    role: session.user.role ?? 'USER',
    image: session.user.image ?? null,
  };
}

export async function requireRole(allowedRoles: UserRole[]): Promise<AuthenticatedUser> {
  const user = await requireAuth();
  if (!allowedRoles.includes(user.role)) {
    throw new AuthError(
      'You do not have permission to perform this action',
      403,
      'FORBIDDEN'
    );
  }
  return user;
}

export function assertGymOwnership(
  gym: { ownerId?: { toString(): string } | string | null },
  user: AuthenticatedUser
): void {
  if (user.role === 'ADMIN') return;
  const ownerId = gym.ownerId ? gym.ownerId.toString() : null;
  if (!ownerId || ownerId !== user.id) {
    throw new AuthError('You do not own this gym listing', 403, 'FORBIDDEN');
  }
}

export function handleApiError(error: unknown): NextResponse<ApiErrorResponse> {
  if (error instanceof AuthError) {
    return NextResponse.json(
      { success: false, error: error.message, code: error.code },
      { status: error.status }
    );
  }

  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        success: false,
        error: error.issues[0]?.message || 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      },
      { status: 400 }
    );
  }

  if (typeof error === 'object' && error !== null) {
    const err = error as { name?: string; code?: number; message?: string; keyPattern?: Record<string, unknown> };
    if (err.code === 11000) {
      const fields = err.keyPattern ? Object.keys(err.keyPattern).join(', ') : 'resource';
      return NextResponse.json(
        {
          success: false,
          error: `Duplicate entry for ${fields}`,
          code: 'DUPLICATE_KEY',
        },
        { status: 409 }
      );
    }
    if (err.name === 'CastError') {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid identifier format',
          code: 'INVALID_ID',
        },
        { status: 400 }
      );
    }
    if (err.name === 'ValidationError') {
      return NextResponse.json(
        {
          success: false,
          error: err.message || 'Database validation error',
          code: 'VALIDATION_ERROR',
        },
        { status: 400 }
      );
    }
  }

  console.error('[API Error]', error);
  return NextResponse.json(
    {
      success: false,
      error: 'Internal server error',
      code: 'INTERNAL_ERROR',
    },
    { status: 500 }
  );
}
