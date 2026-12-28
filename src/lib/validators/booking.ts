import { z } from 'zod';
import type { BookingStatus } from '@/types/domain';

export const BOOKING_STATUSES = ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'CANCELLED'] as const;

export const ALLOWED_BOOKING_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['CHECKED_IN', 'CANCELLED'],
  CHECKED_IN: [],
  CANCELLED: [],
};

export function canTransitionBookingStatus(
  from: BookingStatus,
  to: BookingStatus
): boolean {
  if (from === to) return true;
  return ALLOWED_BOOKING_TRANSITIONS[from].includes(to);
}

export const createBookingSchema = z.object({
  gymId: z.string().trim().min(1, 'Gym ID is required'),
  guestName: z.string().trim().min(2, 'Full name is required').max(120),
  guestEmail: z.string().trim().email('Valid email is required').max(180).toLowerCase(),
  guestPhone: z
    .string()
    .trim()
    .min(7, 'Phone number is required')
    .max(40),
  planName: z.string().trim().min(1, 'Plan selection is required').max(120),
  preferredDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Preferred date must be YYYY-MM-DD'),
  timeSlot: z.string().trim().min(2, 'Time slot is required').max(40),
  notes: z.string().trim().max(500).optional().default(''),
});

export const updateBookingStatusSchema = z.object({
  status: z.enum(BOOKING_STATUSES),
});

export const checkInBookingSchema = z.object({
  bookingCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^NF-[A-Z0-9]{6}$/, 'Booking code must match format NF-XXXXXX'),
});

export const bookingQuerySchema = z.object({
  status: z.enum(BOOKING_STATUSES).optional(),
  gymId: z.string().trim().optional(),
  q: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type UpdateBookingStatusInput = z.infer<typeof updateBookingStatusSchema>;
export type CheckInBookingInput = z.infer<typeof checkInBookingSchema>;
export type BookingQueryInput = z.infer<typeof bookingQuerySchema>;
