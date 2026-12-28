'use client';

import React from 'react';
import Link from 'next/link';
import { BadgeCheck, Clock, MapPin, Navigation } from 'lucide-react';
import type { GymDTO } from '@/types/domain';
import { useLanguage } from '@/contexts/LanguageContext';
import { FavoriteButton } from './FavoriteButton';
import { CompareToggle } from './CompareToggle';
import { RatingStars } from './RatingStars';
import { formatFullPrice, getAmenityIcon, getDistrictLabel, toCompareSummary } from './gym-helpers';

interface GymCardProps {
  gym: GymDTO;
  isFavorited?: boolean;
  onFavoriteToggle?: (gymId: string, favorited: boolean) => void;
  onBookTrial?: (gym: GymDTO) => void;
  highlighted?: boolean;
  onHoverStart?: (gymId: string) => void;
  onHoverEnd?: (gymId: string) => void;
  layout?: 'vertical' | 'horizontal';
}

export function GymCard({
  gym,
  isFavorited = false,
  onFavoriteToggle,
  onBookTrial,
  highlighted = false,
  onHoverStart,
  onHoverEnd,
  layout = 'vertical',
}: GymCardProps) {
  const { lang, t, pickLocalized } = useLanguage();

  const name = pickLocalized(gym.name);
  const districtLabel = getDistrictLabel(gym.district, pickLocalized);
  const compareSummary = toCompareSummary(gym);

  const isHorizontal = layout === 'horizontal';

  return (
    <article
      onMouseEnter={() => onHoverStart?.(gym.id)}
      onMouseLeave={() => onHoverEnd?.(gym.id)}
      className={`group flex overflow-hidden rounded-2xl border bg-white transition-all duration-200 ${
        isHorizontal ? 'flex-col sm:flex-row' : 'flex-col'
      } ${
        highlighted
          ? 'border-red-500 ring-2 ring-red-500/20 shadow-lg'
          : 'border-neutral-200 hover:border-neutral-300 hover:shadow-lg'
      }`}
    >
      {/* Image */}
      <div
        className={`relative shrink-0 overflow-hidden bg-neutral-100 ${
          isHorizontal ? 'aspect-[16/10] sm:aspect-auto sm:w-52' : 'aspect-[16/10] w-full'
        }`}
      >
        <Link href={`/gyms/${gym.slug || gym.id}`} className="block h-full w-full">
          <img
            src={gym.thumbnailUrl || gym.coverImageUrl || '/images/gyms/gym-1-thumb.jpg'}
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Top-left badges */}
        <div
          className={`pointer-events-none absolute left-3 top-3 flex gap-1.5 ${
            isHorizontal ? 'flex-col items-start' : 'flex-wrap items-center'
          }`}
        >
          {gym.verified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-neutral-950/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-sm">
              <BadgeCheck className="h-3 w-3 text-red-400" />
              {t.discovery.verified}
            </span>
          )}
          {gym.is24Hours && (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
              <Clock className="h-3 w-3" />
              {t.discovery.open24h}
            </span>
          )}
        </div>

        {/* Top-right actions */}
        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <CompareToggle gym={compareSummary} variant="icon" />
          <FavoriteButton
            gymId={gym.id}
            initialFavorited={isFavorited}
            onToggle={(next) => onFavoriteToggle?.(gym.id, next)}
            variant="icon"
          />
        </div>

        {/* Bottom-left distance pill */}
        {typeof gym.distanceKm === 'number' && (
          <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-neutral-900 shadow-sm backdrop-blur-sm tabular-nums">
            <Navigation className="h-3 w-3 text-red-600" />
            {gym.distanceKm.toFixed(1)} {t.discovery.kmAway}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <p className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500">
              <MapPin className="h-3 w-3 shrink-0 text-red-600" />
              <span className="truncate">{districtLabel}</span>
            </p>
            <RatingStars
              rating={gym.ratingAvg}
              size="xs"
              showValue
              reviewCount={gym.reviewsCount}
              className="shrink-0"
            />
          </div>

          <Link href={`/gyms/${gym.slug || gym.id}`} className="mt-1.5 block">
            <h3 className="line-clamp-1 text-base font-extrabold tracking-tight text-neutral-950 transition-colors group-hover:text-red-600">
              {name}
            </h3>
          </Link>

          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-neutral-600">
            {pickLocalized(gym.description)}
          </p>

          {/* Amenity preview */}
          {gym.amenities && gym.amenities.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {gym.amenities.slice(0, isHorizontal ? 4 : 3).map((amenity) => (
                <span
                  key={amenity.key}
                  className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-700"
                >
                  {getAmenityIcon(amenity.key, 'h-3 w-3 text-neutral-500')}
                  <span className="max-w-24 truncate">{pickLocalized(amenity.name)}</span>
                </span>
              ))}
              {gym.amenities.length > (isHorizontal ? 4 : 3) && (
                <span className="inline-flex items-center rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-semibold text-neutral-500">
                  +{gym.amenities.length - (isHorizontal ? 4 : 3)}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-neutral-100 pt-3">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
              {t.discovery.startingFrom}
            </span>
            <span className="text-base font-extrabold text-neutral-950 tabular-nums">
              {formatFullPrice(gym.startingPrice, gym.priceUnit, lang)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {onBookTrial && (
              <button
                type="button"
                onClick={() => onBookTrial(gym)}
                className="rounded-full bg-red-600 px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-red-700"
              >
                {t.discovery.bookTrial}
              </button>
            )}
            <Link
              href={`/gyms/${gym.slug || gym.id}`}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                onBookTrial
                  ? 'border border-neutral-200 bg-white text-neutral-800 hover:border-neutral-400 hover:bg-neutral-50'
                  : 'bg-neutral-950 text-white hover:bg-red-600'
              }`}
            >
              {t.discovery.viewDetails}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export function GymCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white animate-pulse">
      <div className="aspect-[16/10] w-full bg-neutral-200" />
      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between">
          <div className="h-3 w-24 rounded bg-neutral-200" />
          <div className="h-3 w-16 rounded bg-neutral-200" />
        </div>
        <div className="h-5 w-3/4 rounded bg-neutral-200" />
        <div className="h-3 w-full rounded bg-neutral-100" />
        <div className="flex gap-1.5">
          <div className="h-5 w-16 rounded bg-neutral-100" />
          <div className="h-5 w-20 rounded bg-neutral-100" />
        </div>
        <div className="flex items-center justify-between border-t border-neutral-100 pt-3">
          <div className="h-6 w-20 rounded bg-neutral-200" />
          <div className="h-7 w-24 rounded-full bg-neutral-200" />
        </div>
      </div>
    </div>
  );
}
