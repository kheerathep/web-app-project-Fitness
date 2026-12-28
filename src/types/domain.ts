export type Locale = 'th' | 'en' | 'cn';

export interface LocalizedString {
  th: string;
  en: string;
  cn: string;
}

export type UserRole = 'USER' | 'GYM_OWNER' | 'ADMIN';
export type AuthProvider = 'credentials' | 'google';

export type GymStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type PriceUnit = 'day' | 'month';

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CHECKED_IN' | 'CANCELLED';

export type AmenityKey =
  | 'free_weights'
  | 'cardio'
  | 'ac'
  | 'showers'
  | 'parking'
  | 'wifi'
  | 'locker'
  | 'trainer'
  | 'classes'
  | 'sauna'
  | 'pool'
  | '24hr';

export interface AmenityCatalogItem {
  key: AmenityKey;
  icon: string;
  label: LocalizedString;
}

export interface DistrictItem {
  value: string;
  label: LocalizedString;
}

export interface GymPlanDTO {
  name: LocalizedString;
  price: LocalizedString;
  priceNumeric: number;
  duration: PriceUnit;
  perks: LocalizedString[];
}

export interface GymAmenityDTO {
  key: AmenityKey;
  icon: string;
  name: LocalizedString;
}

export interface GymOpeningDayDTO {
  day: LocalizedString;
  time: LocalizedString;
}

export interface GymOpeningHoursDTO {
  status: LocalizedString;
  days: GymOpeningDayDTO[];
}

export interface GeoPoint {
  type: 'Point';
  coordinates: [number, number]; // [lng, lat]
}

export interface GymDTO {
  id: string;
  slug: string;
  legacyId?: number;
  name: LocalizedString;
  description: LocalizedString;
  address: LocalizedString;
  district: string;
  location: GeoPoint;
  lat: number;
  lng: number;
  startingPrice: number;
  priceUnit: PriceUnit;
  priceLabel: LocalizedString;
  plans: GymPlanDTO[];
  amenities: GymAmenityDTO[];
  openingHours: GymOpeningHoursDTO;
  is24Hours: boolean;
  tags: string[];
  website: string;
  contact: string;
  thumbnailUrl: string;
  coverImageUrl: string;
  gallery: string[];
  ownerId?: string | null;
  status: GymStatus;
  rejectionReason?: string | null;
  verified: boolean;
  ratingAvg: number;
  reviewsCount: number;
  distanceKm?: number;
  createdAt: string;
  updatedAt: string;
}

export interface RatingBreakdown {
  5: number;
  4: number;
  3: number;
  2: number;
  1: number;
  total: number;
  average: number;
}

export interface ReviewDTO {
  id: string;
  gymId: string;
  userId: string;
  userName: string;
  userAvatar?: string | null;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface FavoriteDTO {
  id: string;
  userId: string;
  gymId: string;
  gym?: GymDTO;
  createdAt: string;
}

export interface TrialBookingDTO {
  id: string;
  bookingCode: string;
  gymId: string;
  gymName?: LocalizedString;
  gymSlug?: string;
  gymThumbnailUrl?: string;
  gymAddress?: LocalizedString;
  gymContact?: string;
  userId?: string | null;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  planName: string;
  preferredDate: string;
  timeSlot: string;
  notes?: string;
  status: BookingStatus;
  checkedInAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  provider: AuthProvider;
  avatar?: string | null;
  phone?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TimeSeriesPoint {
  date: string;
  count: number;
  checkedIn?: number;
}

export interface StatusCountPoint {
  status: string;
  count: number;
}

export interface DistrictMetricPoint {
  district: string;
  gyms: number;
  avgPrice: number;
  avgRating: number;
}

export interface TopGymMetric {
  id: string;
  slug: string;
  name: LocalizedString;
  district: string;
  bookingsCount: number;
  reviewsCount: number;
  ratingAvg: number;
}

export interface AnalyticsDTO {
  totals: {
    gyms: number;
    approvedGyms: number;
    pendingGyms: number;
    rejectedGyms: number;
    users: number;
    owners: number;
    reviews: number;
    bookings: number;
    checkedInBookings: number;
    favorites: number;
    avgRating: number;
  };
  bookingsByStatus: StatusCountPoint[];
  bookingsTrend: TimeSeriesPoint[];
  gymsByDistrict: DistrictMetricPoint[];
  topGyms: TopGymMetric[];
}

export interface PartnerAnalyticsDTO {
  totals: {
    myGyms: number;
    approvedGyms: number;
    pendingGyms: number;
    bookings: number;
    pendingBookings: number;
    confirmedBookings: number;
    checkedInBookings: number;
    reviews: number;
    avgRating: number;
  };
  bookingsByStatus: StatusCountPoint[];
  bookingsTrend: TimeSeriesPoint[];
  gymPerformance: TopGymMetric[];
}
