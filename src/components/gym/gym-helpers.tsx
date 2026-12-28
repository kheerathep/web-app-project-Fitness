import React from 'react';
import {
  Car,
  Clock,
  Dumbbell,
  Flame,
  HeartPulse,
  Lock,
  ShowerHead,
  Snowflake,
  UserCheck,
  Users,
  Waves,
  Wifi,
} from 'lucide-react';
import type { AmenityKey, BookingStatus, DistrictItem, Locale, LocalizedString, PriceUnit } from '@/types/domain';
import { AMENITY_CATALOG, DISTRICT_LIST } from '@/lib/db/seed-data';

export { AMENITY_CATALOG, DISTRICT_LIST };

export const TIME_SLOTS = ['09:00-12:00', '12:00-17:00', '17:00-21:00'] as const;

export function getAmenityIcon(key: AmenityKey | string, className = 'h-4 w-4'): React.ReactNode {
  switch (key) {
    case 'free_weights':
      return <Dumbbell className={className} />;
    case 'cardio':
      return <HeartPulse className={className} />;
    case 'ac':
      return <Snowflake className={className} />;
    case 'showers':
      return <ShowerHead className={className} />;
    case 'parking':
      return <Car className={className} />;
    case 'wifi':
      return <Wifi className={className} />;
    case 'locker':
      return <Lock className={className} />;
    case 'trainer':
      return <UserCheck className={className} />;
    case 'classes':
      return <Users className={className} />;
    case 'sauna':
      return <Flame className={className} />;
    case 'pool':
      return <Waves className={className} />;
    case '24hr':
      return <Clock className={className} />;
    default:
      return <Dumbbell className={className} />;
  }
}

export function getDistrictLabel(
  districtValue: string,
  pickLocalized: (value: LocalizedString | string | undefined | null) => string
): string {
  const found: DistrictItem | undefined = DISTRICT_LIST.find(
    (d) => d.value.toLowerCase() === districtValue.toLowerCase()
  );
  return found ? pickLocalized(found.label) : districtValue;
}

export function formatShortPrice(price: number, unit: PriceUnit): string {
  const formatted = `฿${Math.round(price).toLocaleString('en-US')}`;
  return unit === 'day' ? `${formatted}/d` : formatted;
}

export function formatFullPrice(price: number, unit: PriceUnit, lang: Locale): string {
  const num = Math.round(price).toLocaleString('en-US');
  if (lang === 'th') {
    return unit === 'day' ? `฿${num}/วัน` : `฿${num}/เดือน`;
  }
  if (lang === 'cn') {
    return unit === 'day' ? `฿${num}/天` : `฿${num}/月`;
  }
  return unit === 'day' ? `฿${num}/day` : `฿${num}/mo`;
}

export function getBookingStatusBadgeClass(status: BookingStatus): string {
  switch (status) {
    case 'CONFIRMED':
      return 'border-blue-200 bg-blue-50 text-blue-700';
    case 'CHECKED_IN':
      return 'border-emerald-200 bg-emerald-50 text-emerald-700';
    case 'CANCELLED':
      return 'border-neutral-200 bg-neutral-100 text-neutral-600';
    case 'PENDING':
    default:
      return 'border-amber-200 bg-amber-50 text-amber-700';
  }
}

export function getDirectionsUrl(lat: number, lng: number, name?: string): string {
  const query = name ? `${lat},${lng}` : `${lat},${lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function toCompareSummary(gym: {
  id: string;
  slug: string;
  name: LocalizedString;
  thumbnailUrl: string;
  district: string;
  startingPrice: number;
  priceUnit: PriceUnit;
}) {
  return {
    id: gym.id,
    slug: gym.slug,
    name: gym.name,
    thumbnailUrl: gym.thumbnailUrl,
    district: gym.district,
    startingPrice: gym.startingPrice,
    priceUnit: gym.priceUnit,
  };
}
