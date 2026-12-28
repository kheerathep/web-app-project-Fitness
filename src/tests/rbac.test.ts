import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

vi.mock('@/lib/auth/auth', () => ({
  auth: vi.fn(),
}));

import {
  assertGymOwnership,
  AuthError,
  handleApiError,
  type AuthenticatedUser,
} from '@/lib/auth/rbac';

const ownerUser: AuthenticatedUser = {
  id: 'owner-123',
  email: 'owner@nakhonfit.demo',
  name: 'Somsak Gym Owner',
  role: 'GYM_OWNER',
};

const strangerOwner: AuthenticatedUser = {
  id: 'owner-999',
  email: 'other@nakhonfit.demo',
  name: 'Other Owner',
  role: 'GYM_OWNER',
};

const regularUser: AuthenticatedUser = {
  id: 'user-123',
  email: 'user@nakhonfit.demo',
  name: 'Napat Member',
  role: 'USER',
};

const adminUser: AuthenticatedUser = {
  id: 'admin-123',
  email: 'admin@nakhonfit.demo',
  name: 'NakhonFit Admin',
  role: 'ADMIN',
};

describe('AuthError', () => {
  it('sets default 401 status and UNAUTHORIZED code', () => {
    const err = new AuthError('Authentication required');
    expect(err).toBeInstanceOf(Error);
    expect(err.name).toBe('AuthError');
    expect(err.status).toBe(401);
    expect(err.code).toBe('UNAUTHORIZED');
    expect(err.message).toBe('Authentication required');
  });

  it('supports custom status and code', () => {
    const err = new AuthError('Forbidden resource', 403, 'FORBIDDEN');
    expect(err.status).toBe(403);
    expect(err.code).toBe('FORBIDDEN');
  });
});

describe('assertGymOwnership', () => {
  it('allows the matching gym owner (string or ObjectId-like)', () => {
    expect(() =>
      assertGymOwnership({ ownerId: 'owner-123' }, ownerUser)
    ).not.toThrow();

    expect(() =>
      assertGymOwnership({ ownerId: { toString: () => 'owner-123' } }, ownerUser)
    ).not.toThrow();
  });

  it('allows ADMIN regardless of gym ownership or missing ownerId', () => {
    expect(() =>
      assertGymOwnership({ ownerId: 'someone-else' }, adminUser)
    ).not.toThrow();

    expect(() =>
      assertGymOwnership({ ownerId: null }, adminUser)
    ).not.toThrow();
  });

  it('rejects a stranger with AuthError 403', () => {
    expect(() =>
      assertGymOwnership({ ownerId: 'owner-123' }, strangerOwner)
    ).toThrowError(AuthError);

    try {
      assertGymOwnership({ ownerId: 'owner-123' }, regularUser);
    } catch (err) {
      expect(err).toBeInstanceOf(AuthError);
      expect((err as AuthError).status).toBe(403);
      expect((err as AuthError).code).toBe('FORBIDDEN');
    }
  });

  it('rejects a gym without an owner for non-admin users', () => {
    for (const gym of [{ ownerId: null }, { ownerId: undefined }]) {
      try {
        assertGymOwnership(gym, ownerUser);
        expect.unreachable('Expected assertGymOwnership to throw');
      } catch (err) {
        expect(err).toBeInstanceOf(AuthError);
        expect((err as AuthError).status).toBe(403);
      }
    }
  });
});

describe('handleApiError', () => {
  it('maps ZodError to HTTP 400 with field details', async () => {
    const schema = z.object({
      email: z.string().email('Invalid email'),
      rating: z.number().min(1),
    });

    const parsed = schema.safeParse({ email: 'nope', rating: 0 });
    expect(parsed.success).toBe(false);
    if (parsed.success) return;

    const res = handleApiError(parsed.error);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.code).toBe('VALIDATION_ERROR');
    expect(body.error).toBe('Invalid email');
    expect(body.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'email', message: 'Invalid email' }),
        expect.objectContaining({ field: 'rating' }),
      ])
    );
  });

  it('maps AuthError to its configured status and code', async () => {
    const res = handleApiError(new AuthError('Forbidden', 403, 'FORBIDDEN'));
    const body = await res.json();

    expect(res.status).toBe(403);
    expect(body).toEqual({
      success: false,
      error: 'Forbidden',
      code: 'FORBIDDEN',
    });
  });

  it('maps Mongo duplicate key error (11000) to HTTP 409', async () => {
    const duplicateError = {
      name: 'MongoServerError',
      code: 11000,
      keyPattern: { gymId: 1, userId: 1 },
    };

    const res = handleApiError(duplicateError);
    const body = await res.json();

    expect(res.status).toBe(409);
    expect(body).toEqual({
      success: false,
      error: 'Duplicate entry for gymId, userId',
      code: 'DUPLICATE_KEY',
    });
  });

  it('maps Mongoose CastError to HTTP 400', async () => {
    const res = handleApiError({ name: 'CastError', message: 'Cast to ObjectId failed' });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.code).toBe('INVALID_ID');
  });

  it('maps unexpected errors to HTTP 500 without leaking internals', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = handleApiError(new Error('secret stack info'));
    const body = await res.json();
    spy.mockRestore();

    expect(res.status).toBe(500);
    expect(body).toEqual({
      success: false,
      error: 'Internal server error',
      code: 'INTERNAL_ERROR',
    });
  });
});
