import type {
  AuthProvider,
  BookingStatus,
  GymAmenityDTO,
  GymDTO,
  GymOpeningHoursDTO,
  GymPlanDTO,
  GymStatus,
  LocalizedString,
  PriceUnit,
  ReviewDTO,
  TrialBookingDTO,
  UserDTO,
  UserRole,
} from '@/types/domain';

type IdLike = { toString(): string } | string;
type DateLike = Date | string | null | undefined;

function toId(value: IdLike | null | undefined): string {
  if (!value) return '';
  return typeof value === 'string' ? value : value.toString();
}

function toIso(value: DateLike): string {
  if (!value) return new Date(0).toISOString();
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return base || `gym-${Date.now()}`;
}

export function maskEmail(email: string): string {
  const parts = email.split('@');
  if (parts.length !== 2) return '***';
  const [local, domain] = parts;
  if (local.length <= 2) {
    return `${local[0] ?? '*'}***@${domain}`;
  }
  return `${local.slice(0, 2)}***@${domain}`;
}

export function maskPhone(phone: string): string {
  const cleaned = phone.trim();
  if (cleaned.length <= 4) return '****';
  return `${'*'.repeat(Math.max(3, cleaned.length - 4))}${cleaned.slice(-4)}`;
}

export interface SerializedGymInput {
  _id: IdLike;
  slug: string;
  legacyId?: number;
  name: LocalizedString;
  description: LocalizedString;
  address: LocalizedString;
  district: string;
  location: { type: 'Point'; coordinates: [number, number] | number[] };
  startingPrice: number;
  priceUnit: PriceUnit;
  priceLabel: LocalizedString;
  plans?: GymPlanDTO[];
  amenities?: GymAmenityDTO[];
  openingHours: GymOpeningHoursDTO;
  is24Hours?: boolean;
  tags?: string[];
  website?: string;
  contact?: string;
  thumbnailUrl: string;
  coverImageUrl: string;
  gallery?: string[];
  ownerId?: IdLike | null;
  status: GymStatus;
  rejectionReason?: string | null;
  verified?: boolean;
  ratingAvg?: number;
  reviewsCount?: number;
  distanceKm?: number;
  distanceMeters?: number;
  createdAt?: DateLike;
  updatedAt?: DateLike;
}

export function serializeGym(doc: SerializedGymInput): GymDTO {
  const coords = doc.location?.coordinates ?? [100.064, 13.8199];
  const lng = Number(coords[0] ?? 0);
  const lat = Number(coords[1] ?? 0);

  let distanceKm: number | undefined;
  if (typeof doc.distanceKm === 'number' && Number.isFinite(doc.distanceKm)) {
    distanceKm = Math.round(doc.distanceKm * 100) / 100;
  } else if (typeof doc.distanceMeters === 'number' && Number.isFinite(doc.distanceMeters)) {
    distanceKm = Math.round((doc.distanceMeters / 1000) * 100) / 100;
  }

  return {
    id: toId(doc._id),
    slug: doc.slug,
    ...(doc.legacyId !== undefined ? { legacyId: doc.legacyId } : {}),
    name: {
      th: doc.name.th,
      en: doc.name.en,
      cn: doc.name.cn,
    },
    description: {
      th: doc.description.th,
      en: doc.description.en,
      cn: doc.description.cn,
    },
    address: {
      th: doc.address.th,
      en: doc.address.en,
      cn: doc.address.cn,
    },
    district: doc.district,
    location: {
      type: 'Point',
      coordinates: [lng, lat],
    },
    lat,
    lng,
    startingPrice: doc.startingPrice,
    priceUnit: doc.priceUnit,
    priceLabel: {
      th: doc.priceLabel.th,
      en: doc.priceLabel.en,
      cn: doc.priceLabel.cn,
    },
    plans: (doc.plans ?? []).map((p) => ({
      name: { th: p.name.th, en: p.name.en, cn: p.name.cn },
      price: { th: p.price.th, en: p.price.en, cn: p.price.cn },
      priceNumeric: p.priceNumeric,
      duration: p.duration,
      perks: (p.perks ?? []).map((perk) => ({ th: perk.th, en: perk.en, cn: perk.cn })),
    })),
    amenities: (doc.amenities ?? []).map((a) => ({
      key: a.key,
      icon: a.icon,
      name: { th: a.name.th, en: a.name.en, cn: a.name.cn },
    })),
    openingHours: {
      status: {
        th: doc.openingHours.status.th,
        en: doc.openingHours.status.en,
        cn: doc.openingHours.status.cn,
      },
      days: (doc.openingHours.days ?? []).map((d) => ({
        day: { th: d.day.th, en: d.day.en, cn: d.day.cn },
        time: { th: d.time.th, en: d.time.en, cn: d.time.cn },
      })),
    },
    is24Hours: Boolean(doc.is24Hours),
    tags: doc.tags ?? [],
    website: doc.website ?? '',
    contact: doc.contact ?? '-',
    thumbnailUrl: doc.thumbnailUrl,
    coverImageUrl: doc.coverImageUrl,
    gallery: doc.gallery ?? [],
    ownerId: doc.ownerId ? toId(doc.ownerId) : null,
    status: doc.status,
    rejectionReason: doc.rejectionReason ?? null,
    verified: Boolean(doc.verified),
    ratingAvg: doc.ratingAvg ?? 0,
    reviewsCount: doc.reviewsCount ?? 0,
    ...(distanceKm !== undefined ? { distanceKm } : {}),
    createdAt: toIso(doc.createdAt),
    updatedAt: toIso(doc.updatedAt),
  };
}

interface PopulatedUserRef {
  _id?: IdLike;
  name?: string;
  avatar?: string | null;
}

export interface SerializedReviewInput {
  _id: IdLike;
  gymId: IdLike | { _id: IdLike };
  userId: IdLike | PopulatedUserRef;
  rating: number;
  comment: string;
  createdAt?: DateLike;
  updatedAt?: DateLike;
}

function isPopulatedRef(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && '_id' in value && 'name' in value;
}

export function serializeReview(doc: SerializedReviewInput): ReviewDTO {
  const userObj = isPopulatedRef(doc.userId)
    ? (doc.userId as PopulatedUserRef)
    : null;
  const gymId =
    typeof doc.gymId === 'object' && doc.gymId !== null && '_id' in doc.gymId
      ? toId(doc.gymId._id)
      : toId(doc.gymId as IdLike);

  return {
    id: toId(doc._id),
    gymId,
    userId: userObj ? toId(userObj._id) : toId(doc.userId as IdLike),
    userName: userObj?.name ?? 'Member',
    userAvatar: userObj?.avatar ?? null,
    rating: doc.rating,
    comment: doc.comment,
    createdAt: toIso(doc.createdAt),
    updatedAt: toIso(doc.updatedAt),
  };
}

interface PopulatedGymRef {
  _id: IdLike;
  slug?: string;
  name?: LocalizedString;
  address?: LocalizedString;
  contact?: string;
  thumbnailUrl?: string;
  district?: string;
  location?: { type: 'Point'; coordinates: [number, number] | number[] };
}

export interface SerializedBookingInput {
  _id: IdLike;
  bookingCode: string;
  gymId: IdLike | PopulatedGymRef;
  userId?: IdLike | null;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  planName: string;
  preferredDate: string;
  timeSlot: string;
  notes?: string;
  status: BookingStatus;
  checkedInAt?: DateLike;
  createdAt?: DateLike;
  updatedAt?: DateLike;
}

export function serializeBooking(
  doc: SerializedBookingInput,
  options?: { maskGuest?: boolean }
): TrialBookingDTO {
  const gymPopulated =
    typeof doc.gymId === 'object' &&
    doc.gymId !== null &&
    '_id' in doc.gymId &&
    ('slug' in doc.gymId || 'name' in doc.gymId)
      ? (doc.gymId as PopulatedGymRef)
      : null;

  return {
    id: toId(doc._id),
    bookingCode: doc.bookingCode,
    gymId: gymPopulated ? toId(gymPopulated._id) : toId(doc.gymId as IdLike),
    ...(gymPopulated?.name ? { gymName: { ...gymPopulated.name } } : {}),
    ...(gymPopulated?.slug ? { gymSlug: gymPopulated.slug } : {}),
    ...(gymPopulated?.thumbnailUrl ? { gymThumbnailUrl: gymPopulated.thumbnailUrl } : {}),
    ...(gymPopulated?.address ? { gymAddress: { ...gymPopulated.address } } : {}),
    ...(gymPopulated?.contact ? { gymContact: gymPopulated.contact } : {}),
    userId: doc.userId ? toId(doc.userId) : null,
    guestName: doc.guestName,
    guestEmail: options?.maskGuest ? maskEmail(doc.guestEmail) : doc.guestEmail,
    guestPhone: options?.maskGuest ? maskPhone(doc.guestPhone) : doc.guestPhone,
    planName: doc.planName,
    preferredDate: doc.preferredDate,
    timeSlot: doc.timeSlot,
    notes: doc.notes ?? '',
    status: doc.status,
    checkedInAt: doc.checkedInAt ? toIso(doc.checkedInAt) : null,
    createdAt: toIso(doc.createdAt),
    updatedAt: toIso(doc.updatedAt),
  };
}

export interface SerializedUserInput {
  _id: IdLike;
  name: string;
  email: string;
  role: UserRole;
  provider: AuthProvider;
  avatar?: string | null;
  phone?: string | null;
  createdAt?: DateLike;
  updatedAt?: DateLike;
}

export function serializeUser(doc: SerializedUserInput): UserDTO {
  return {
    id: toId(doc._id),
    name: doc.name,
    email: doc.email,
    role: doc.role,
    provider: doc.provider,
    avatar: doc.avatar ?? null,
    phone: doc.phone ?? null,
    createdAt: toIso(doc.createdAt),
    updatedAt: toIso(doc.updatedAt),
  };
}
