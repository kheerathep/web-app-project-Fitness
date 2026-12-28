import { describe, expect, it } from 'vitest';
import {
  canTransitionBookingStatus,
  checkInBookingSchema,
  createBookingSchema,
  createGymSchema,
  createReviewSchema,
  registerSchema,
} from '@/lib/validators';

const localizedSample = {
  th: 'ตัวอย่างข้อความ',
  en: 'Sample text',
  cn: '示例文本',
};

const validGymPayload = {
  name: {
    th: 'เจ็ทส์ ฟิตเนส เซ็นทรัล นครปฐม',
    en: 'Jetts Fitness Central Nakhon Pathom',
    cn: 'Jetts 健身中心 佛统中央广场',
  },
  slug: 'jetts-central-nakhon-pathom',
  description: localizedSample,
  address: localizedSample,
  district: 'Mueang Nakhon Pathom',
  lat: 13.8199,
  lng: 100.0616,
  startingPrice: 1500,
  priceUnit: 'month' as const,
  thumbnailUrl: '/images/gyms/gym-1-thumb.jpg',
  coverImageUrl: 'https://example.com/gym-1-cover.jpg',
};

describe('registerSchema', () => {
  it('accepts valid USER and GYM_OWNER registrations and normalizes email', () => {
    const member = registerSchema.parse({
      name: '  Napat Member  ',
      email: '  USER@Example.COM ',
      password: 'Password123!',
      phone: '0812345678',
    });

    expect(member.name).toBe('Napat Member');
    expect(member.email).toBe('user@example.com');
    expect(member.role).toBe('USER');

    const owner = registerSchema.parse({
      name: 'Gym Owner',
      email: 'owner@example.com',
      password: 'Password123!',
      role: 'GYM_OWNER',
    });

    expect(owner.role).toBe('GYM_OWNER');
  });

  it('blocks ADMIN self-registration', () => {
    const result = registerSchema.safeParse({
      name: 'Attacker',
      email: 'attacker@example.com',
      password: 'StrongPassword123',
      role: 'ADMIN',
    });

    expect(result.success).toBe(false);
  });

  it('enforces email, name, and password length rules', () => {
    expect(
      registerSchema.safeParse({
        name: 'A',
        email: 'valid@example.com',
        password: 'Password123!',
      }).success
    ).toBe(false);

    expect(
      registerSchema.safeParse({
        name: 'Valid Name',
        email: 'not-an-email',
        password: 'Password123!',
      }).success
    ).toBe(false);

    expect(
      registerSchema.safeParse({
        name: 'Valid Name',
        email: 'valid@example.com',
        password: 'short',
      }).success
    ).toBe(false);
  });
});

describe('createGymSchema', () => {
  it('accepts a valid gym payload with localized strings and coordinates', () => {
    const parsed = createGymSchema.parse(validGymPayload);

    expect(parsed.lat).toBe(13.8199);
    expect(parsed.lng).toBe(100.0616);
    expect(parsed.plans).toEqual([]);
    expect(parsed.amenities).toEqual([]);
    expect(parsed.is24Hours).toBe(false);
  });

  it('rejects out-of-range latitude and longitude coordinates', () => {
    expect(
      createGymSchema.safeParse({ ...validGymPayload, lat: 91 }).success
    ).toBe(false);
    expect(
      createGymSchema.safeParse({ ...validGymPayload, lat: -91 }).success
    ).toBe(false);
    expect(
      createGymSchema.safeParse({ ...validGymPayload, lng: 181 }).success
    ).toBe(false);
    expect(
      createGymSchema.safeParse({ ...validGymPayload, lng: -181 }).success
    ).toBe(false);
  });

  it('rejects missing localized string values', () => {
    expect(
      createGymSchema.safeParse({
        ...validGymPayload,
        name: { th: 'ชื่อไทย', en: '', cn: '中文名' },
      }).success
    ).toBe(false);

    expect(
      createGymSchema.safeParse({
        ...validGymPayload,
        description: { th: '   ', en: 'Valid EN', cn: '有效中文' },
      }).success
    ).toBe(false);
  });

  it('rejects unsafe image URLs and invalid slugs', () => {
    expect(
      createGymSchema.safeParse({
        ...validGymPayload,
        thumbnailUrl: 'javascript:alert(1)',
      }).success
    ).toBe(false);

    expect(
      createGymSchema.safeParse({
        ...validGymPayload,
        slug: 'Invalid Slug With Spaces',
      }).success
    ).toBe(false);
  });
});

describe('createReviewSchema', () => {
  it('accepts integer ratings between 1 and 5 with valid comments', () => {
    const parsed = createReviewSchema.parse({
      rating: 5,
      comment: '  Clean facility and friendly trainers!  ',
    });

    expect(parsed.rating).toBe(5);
    expect(parsed.comment).toBe('Clean facility and friendly trainers!');
  });

  it('rejects ratings outside 1-5 or non-integer ratings', () => {
    expect(
      createReviewSchema.safeParse({ rating: 0, comment: 'Too low rating' }).success
    ).toBe(false);
    expect(
      createReviewSchema.safeParse({ rating: 6, comment: 'Too high rating' }).success
    ).toBe(false);
    expect(
      createReviewSchema.safeParse({ rating: 4.5, comment: 'Decimal rating' }).success
    ).toBe(false);
  });

  it('rejects comments shorter than 5 or longer than 1000 characters', () => {
    expect(
      createReviewSchema.safeParse({ rating: 4, comment: 'Good' }).success
    ).toBe(false);
    expect(
      createReviewSchema.safeParse({ rating: 4, comment: 'a'.repeat(1001) }).success
    ).toBe(false);
  });
});

describe('createBookingSchema & checkInBookingSchema', () => {
  const validBooking = {
    gymId: '660000000000000000000001',
    guestName: 'Arisa Wong',
    guestEmail: 'ARISA@Example.COM',
    guestPhone: '089 321 4455',
    planName: 'Free Trial Pass',
    preferredDate: '2026-12-30',
    timeSlot: '18:00 - 19:00',
  };

  it('accepts valid booking payload and lowercases guest email', () => {
    const parsed = createBookingSchema.parse(validBooking);

    expect(parsed.guestEmail).toBe('arisa@example.com');
    expect(parsed.notes).toBe('');
  });

  it('rejects invalid email, phone, date, and time slot', () => {
    expect(
      createBookingSchema.safeParse({ ...validBooking, guestEmail: 'bad-email' }).success
    ).toBe(false);
    expect(
      createBookingSchema.safeParse({ ...validBooking, guestPhone: '12345' }).success
    ).toBe(false);
    expect(
      createBookingSchema.safeParse({ ...validBooking, preferredDate: '30-12-2026' }).success
    ).toBe(false);
    expect(
      createBookingSchema.safeParse({ ...validBooking, timeSlot: ' ' }).success
    ).toBe(false);
  });

  it('validates booking code format in checkInBookingSchema', () => {
    expect(checkInBookingSchema.parse({ bookingCode: 'nf-10ab2c' }).bookingCode).toBe(
      'NF-10AB2C'
    );
    expect(checkInBookingSchema.safeParse({ bookingCode: 'INVALID' }).success).toBe(false);
  });
});

describe('canTransitionBookingStatus', () => {
  it('allows valid state transitions and idempotent same-status updates', () => {
    expect(canTransitionBookingStatus('PENDING', 'CONFIRMED')).toBe(true);
    expect(canTransitionBookingStatus('PENDING', 'CANCELLED')).toBe(true);
    expect(canTransitionBookingStatus('CONFIRMED', 'CHECKED_IN')).toBe(true);
    expect(canTransitionBookingStatus('CONFIRMED', 'CANCELLED')).toBe(true);
    expect(canTransitionBookingStatus('PENDING', 'PENDING')).toBe(true);
    expect(canTransitionBookingStatus('CHECKED_IN', 'CHECKED_IN')).toBe(true);
  });

  it('rejects invalid state transitions', () => {
    expect(canTransitionBookingStatus('PENDING', 'CHECKED_IN')).toBe(false);
    expect(canTransitionBookingStatus('CONFIRMED', 'PENDING')).toBe(false);
    expect(canTransitionBookingStatus('CHECKED_IN', 'CONFIRMED')).toBe(false);
    expect(canTransitionBookingStatus('CHECKED_IN', 'CANCELLED')).toBe(false);
    expect(canTransitionBookingStatus('CANCELLED', 'PENDING')).toBe(false);
    expect(canTransitionBookingStatus('CANCELLED', 'CONFIRMED')).toBe(false);
    expect(canTransitionBookingStatus('CANCELLED', 'CHECKED_IN')).toBe(false);
  });
});
