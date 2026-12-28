import crypto from 'crypto';
import QRCode from 'qrcode';
import { TrialBooking } from '@/lib/db/models';

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 6;
const BOOKING_CODE_REGEX = /^NF-[A-Z0-9]{6}$/;

export function normalizeBookingCode(code: string): string {
  return code.trim().toUpperCase();
}

export function isValidBookingCode(code: string): boolean {
  return BOOKING_CODE_REGEX.test(normalizeBookingCode(code));
}

function randomBookingCode(): string {
  let suffix = '';
  for (let i = 0; i < CODE_LENGTH; i++) {
    suffix += CODE_CHARS[crypto.randomInt(0, CODE_CHARS.length)];
  }
  return `NF-${suffix}`;
}

/**
 * Generates a unique booking code matching NF-XXXXXX, retrying on collision.
 */
export async function generateUniqueBookingCode(maxAttempts = 12): Promise<string> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const code = randomBookingCode();
    const exists = await TrialBooking.exists({ bookingCode: code });
    if (!exists) return code;
  }
  throw new Error('Unable to generate a unique booking code after multiple attempts');
}

function getAppBaseUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.AUTH_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '');

  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  return 'http://localhost:3000';
}

/**
 * Generates a PNG data URL QR code encoding the public booking pass link.
 */
export async function generateBookingQrDataUrl(bookingCode: string): Promise<string> {
  const normalized = normalizeBookingCode(bookingCode);
  const trackingUrl = `${getAppBaseUrl()}/bookings/${normalized}`;
  return QRCode.toDataURL(trackingUrl, {
    width: 320,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#111827',
      light: '#FFFFFF',
    },
  });
}
