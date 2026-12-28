import { z } from 'zod';

export const AMENITY_KEYS = [
  'free_weights',
  'cardio',
  'ac',
  'showers',
  'parking',
  'wifi',
  'locker',
  'trainer',
  'classes',
  'sauna',
  'pool',
  '24hr',
] as const;

export const localizedStringSchema = z.object({
  th: z.string().trim().min(1, 'Thai text is required').max(1000),
  en: z.string().trim().min(1, 'English text is required').max(1000),
  cn: z.string().trim().min(1, 'Chinese text is required').max(1000),
});

export const gymPlanSchema = z.object({
  name: localizedStringSchema,
  price: localizedStringSchema,
  priceNumeric: z.number().finite().min(0).max(500000),
  duration: z.enum(['day', 'month']),
  perks: z.array(localizedStringSchema).max(20).default([]),
});

export const gymAmenitySchema = z.object({
  key: z.enum(AMENITY_KEYS),
  icon: z.string().trim().min(1).max(60),
  name: localizedStringSchema,
});

export const gymOpeningDaySchema = z.object({
  day: localizedStringSchema,
  time: localizedStringSchema,
});

export const gymOpeningHoursSchema = z.object({
  status: localizedStringSchema,
  days: z.array(gymOpeningDaySchema).max(14).default([]),
});

const safeImageUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => val.startsWith('/') || val.startsWith('https://') || val.startsWith('http://'),
    'Image URL must be a relative path or HTTP(S) URL'
  );

export const createGymSchema = z.object({
  name: localizedStringSchema,
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must contain only lowercase letters, numbers, and hyphens')
    .min(2)
    .max(120)
    .optional(),
  description: localizedStringSchema,
  address: localizedStringSchema,
  district: z.string().trim().min(2).max(100),
  lat: z.number().finite().min(-90).max(90),
  lng: z.number().finite().min(-180).max(180),
  startingPrice: z.number().finite().min(0).max(500000),
  priceUnit: z.enum(['day', 'month']).default('month'),
  priceLabel: localizedStringSchema.optional(),
  plans: z.array(gymPlanSchema).max(20).default([]),
  amenities: z.array(gymAmenitySchema).max(20).default([]),
  openingHours: gymOpeningHoursSchema.optional(),
  is24Hours: z.boolean().default(false),
  tags: z.array(z.string().trim().max(40)).max(20).default([]),
  website: z
    .string()
    .trim()
    .refine(
      (val) => !val || val.startsWith('https://') || val.startsWith('http://'),
      'Website must be an HTTP(S) URL'
    )
    .optional()
    .default(''),
  contact: z.string().trim().max(100).default('-'),
  thumbnailUrl: safeImageUrlSchema,
  coverImageUrl: safeImageUrlSchema,
  gallery: z.array(safeImageUrlSchema).max(12).default([]),
});

export const updateGymSchema = createGymSchema.partial();

export const gymModerationSchema = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED']),
  rejectionReason: z.string().trim().max(500).optional().nullable(),
  verified: z.boolean().optional(),
});

export const gymQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  district: z.string().trim().max(100).optional(),
  minPrice: z.coerce.number().finite().min(0).optional(),
  maxPrice: z.coerce.number().finite().min(0).optional(),
  priceUnit: z.enum(['day', 'month']).optional(),
  amenities: z.string().trim().optional(), // comma-separated keys
  is24Hours: z.enum(['true', 'false']).optional(),
  verified: z.enum(['true', 'false']).optional(),
  minRating: z.coerce.number().finite().min(0).max(5).optional(),
  lat: z.coerce.number().finite().min(-90).max(90).optional(),
  lng: z.coerce.number().finite().min(-180).max(180).optional(),
  radiusKm: z.coerce.number().finite().positive().max(200).optional(),
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED']).optional(),
  sort: z
    .enum(['featured', 'rating_desc', 'price_asc', 'price_desc', 'nearest', 'newest'])
    .default('featured'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(24),
});

export type CreateGymInput = z.infer<typeof createGymSchema>;
export type UpdateGymInput = z.infer<typeof updateGymSchema>;
export type GymModerationInput = z.infer<typeof gymModerationSchema>;
export type GymQueryInput = z.infer<typeof gymQuerySchema>;
