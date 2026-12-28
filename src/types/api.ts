import type { AmenityKey, BookingStatus, GymStatus, PriceUnit } from './domain';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
  message?: string;
}

export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  error: string;
  code?: string;
  details?: ApiErrorDetail[];
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export type GymSortOption =
  | 'featured'
  | 'rating_desc'
  | 'price_asc'
  | 'price_desc'
  | 'nearest'
  | 'newest';

export interface GymFilterParams {
  q?: string;
  district?: string;
  minPrice?: number;
  maxPrice?: number;
  priceUnit?: PriceUnit;
  amenities?: AmenityKey[];
  is24Hours?: boolean;
  verified?: boolean;
  minRating?: number;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  status?: GymStatus;
  sort?: GymSortOption;
  page?: number;
  limit?: number;
}

export interface BookingFilterParams {
  status?: BookingStatus;
  gymId?: string;
  q?: string;
  page?: number;
  limit?: number;
}
