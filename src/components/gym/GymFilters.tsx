'use client';

import React, { useState } from 'react';
import {
  BadgeCheck,
  Clock,
  Loader2,
  Navigation,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { AmenityKey, PriceUnit } from '@/types/domain';
import type { GymSortOption } from '@/types/api';
import { useLanguage } from '@/contexts/LanguageContext';
import { AMENITY_CATALOG, DISTRICT_LIST, getAmenityIcon } from './gym-helpers';

export interface GymFilterState {
  q: string;
  district: string;
  maxPrice: string;
  priceUnit: '' | PriceUnit;
  amenities: AmenityKey[];
  is24Hours: boolean;
  verified: boolean;
  sort: GymSortOption;
  radiusKm: string;
}

interface GymFiltersProps {
  filters: GymFilterState;
  onChange: (next: GymFilterState) => void;
  onReset: () => void;
  onUseMyLocation?: () => void;
  onClearLocation?: () => void;
  hasLocation?: boolean;
  locating?: boolean;
  locationError?: string | null;
  totalCount?: number;
  compact?: boolean;
}

const RADIUS_OPTIONS = ['3', '5', '10', '20', '35'];
const MAX_PRICE_PRESETS = ['500', '1000', '1500', '2500'];

export function GymFilters({
  filters,
  onChange,
  onReset,
  onUseMyLocation,
  onClearLocation,
  hasLocation = false,
  locating = false,
  locationError = null,
  totalCount,
  compact = false,
}: GymFiltersProps) {
  const { t, pickLocalized } = useLanguage();
  const [expanded, setExpanded] = useState(!compact);

  const activeAdvancedCount =
    (filters.maxPrice ? 1 : 0) +
    (filters.priceUnit ? 1 : 0) +
    filters.amenities.length +
    (filters.verified ? 1 : 0);

  const hasAnyFilter = Boolean(
    filters.q ||
      filters.district ||
      filters.maxPrice ||
      filters.priceUnit ||
      filters.amenities.length > 0 ||
      filters.is24Hours ||
      filters.verified ||
      hasLocation
  );

  function update<K extends keyof GymFilterState>(key: K, value: GymFilterState[K]) {
    onChange({ ...filters, [key]: value });
  }

  function toggleAmenity(key: AmenityKey) {
    const exists = filters.amenities.includes(key);
    const next = exists
      ? filters.amenities.filter((a) => a !== key)
      : [...filters.amenities, key];
    update('amenities', next);
  }

  return (
    <div className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-3.5 shadow-sm sm:p-4">
      {/* Row 1: Search + Location */}
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={filters.q}
            onChange={(e) => update('q', e.target.value)}
            placeholder={t.hero.searchPlaceholder}
            className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 pl-10 pr-9 text-sm font-medium text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-950/10"
          />
          {filters.q && (
            <button
              type="button"
              onClick={() => update('q', '')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-neutral-400 hover:bg-neutral-200 hover:text-neutral-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {onUseMyLocation && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={hasLocation ? onClearLocation : onUseMyLocation}
              disabled={locating}
              className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition-colors ${
                hasLocation
                  ? 'border-red-600 bg-red-600 text-white hover:bg-red-700'
                  : 'border-neutral-200 bg-white text-neutral-800 hover:border-neutral-400 hover:bg-neutral-50'
              }`}
            >
              {locating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Navigation className={`h-3.5 w-3.5 ${hasLocation ? 'fill-white' : 'text-red-600'}`} />
              )}
              <span>{locating ? t.map.locating : t.map.useMyLocation}</span>
              {hasLocation && <X className="ml-0.5 h-3 w-3" />}
            </button>
          </div>
        )}
      </div>

      {locationError && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800">
          {locationError}
        </p>
      )}

      {/* Row 2: District, Sort, Quick Chips, Expand toggle */}
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={filters.district}
          onChange={(e) => update('district', e.target.value)}
          aria-label={t.discovery.district}
          className="h-9 rounded-full border border-neutral-200 bg-white px-3 text-xs font-semibold text-neutral-800 focus:border-neutral-950 focus:outline-none"
        >
          <option value="">{t.discovery.allDistricts}</option>
          {DISTRICT_LIST.map((d) => (
            <option key={d.value} value={d.value}>
              {pickLocalized(d.label)}
            </option>
          ))}
        </select>

        <select
          value={filters.sort}
          onChange={(e) => update('sort', e.target.value as GymSortOption)}
          aria-label={t.discovery.sortLabel}
          className="h-9 rounded-full border border-neutral-200 bg-white px-3 text-xs font-semibold text-neutral-800 focus:border-neutral-950 focus:outline-none"
        >
          <option value="featured">{t.discovery.sortFeatured}</option>
          <option value="rating_desc">{t.discovery.sortRating}</option>
          <option value="price_asc">{t.discovery.sortPriceAsc}</option>
          <option value="price_desc">{t.discovery.sortPriceDesc}</option>
          {hasLocation && <option value="nearest">{t.discovery.sortNearest}</option>}
          <option value="newest">{t.discovery.sortNewest}</option>
        </select>

        {hasLocation && (
          <select
            value={filters.radiusKm}
            onChange={(e) => update('radiusKm', e.target.value)}
            aria-label={t.map.radiusLabel}
            className="h-9 rounded-full border border-red-200 bg-red-50 px-3 text-xs font-semibold text-red-700 focus:border-red-600 focus:outline-none"
          >
            <option value="">{t.map.anyDistance}</option>
            {RADIUS_OPTIONS.map((r) => (
              <option key={r} value={r}>
                ≤ {r} km
              </option>
            ))}
          </select>
        )}

        <button
          type="button"
          onClick={() => update('is24Hours', !filters.is24Hours)}
          className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-bold transition-colors ${
            filters.is24Hours
              ? 'border-neutral-950 bg-neutral-950 text-white'
              : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
          }`}
        >
          <Clock className="h-3.5 w-3.5" />
          {t.discovery.open24h}
        </button>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-bold transition-colors ${
            expanded || activeAdvancedCount > 0
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>{t.discovery.filters}</span>
          {activeAdvancedCount > 0 && (
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
              {activeAdvancedCount}
            </span>
          )}
        </button>

        {hasAnyFilter && (
          <button
            type="button"
            onClick={onReset}
            className="ml-auto text-xs font-bold text-red-600 hover:text-red-700 hover:underline"
          >
            {t.discovery.clearAll}
          </button>
        )}
      </div>

      {/* Expandable advanced filters */}
      {expanded && (
        <div className="space-y-3 border-t border-neutral-100 pt-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                {t.discovery.maxPrice}
              </label>
              <div className="flex flex-col gap-1.5">
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={filters.maxPrice}
                  onChange={(e) => update('maxPrice', e.target.value)}
                  placeholder="e.g. 1500"
                  className="h-9 w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 text-xs font-semibold text-neutral-900 focus:border-neutral-950 focus:bg-white focus:outline-none"
                />
                <div className="flex flex-wrap gap-1">
                  {MAX_PRICE_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => update('maxPrice', filters.maxPrice === preset ? '' : preset)}
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold transition-colors ${
                        filters.maxPrice === preset
                          ? 'bg-neutral-950 text-white'
                          : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                      }`}
                    >
                      ≤ ฿{Number(preset).toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                {t.discovery.priceUnit}
              </label>
              <select
                value={filters.priceUnit}
                onChange={(e) => update('priceUnit', e.target.value as '' | PriceUnit)}
                className="h-9 w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 text-xs font-semibold text-neutral-900 focus:border-neutral-950 focus:bg-white focus:outline-none"
              >
                <option value="">{t.discovery.allUnits}</option>
                <option value="day">{t.discovery.perDay}</option>
                <option value="month">{t.discovery.perMonth}</option>
              </select>
            </div>

            <div className="flex flex-col justify-end">
              <button
                type="button"
                onClick={() => update('verified', !filters.verified)}
                className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-bold transition-colors ${
                  filters.verified
                    ? 'border-neutral-950 bg-neutral-950 text-white'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
                }`}
              >
                <BadgeCheck className={`h-3.5 w-3.5 ${filters.verified ? 'text-red-400' : 'text-neutral-500'}`} />
                {t.discovery.verifiedOnly}
              </button>
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              {t.discovery.amenities}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {AMENITY_CATALOG.map((item) => {
                const active = filters.amenities.includes(item.key);
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleAmenity(item.key)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      active
                        ? 'border-red-600 bg-red-600 text-white'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-400 hover:bg-white'
                    }`}
                  >
                    {getAmenityIcon(item.key, 'h-3 w-3')}
                    <span>{pickLocalized(item.label)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Optional result count footer */}
      {typeof totalCount === 'number' && (
        <div className="flex items-center justify-between pt-0.5 text-xs font-semibold text-neutral-500">
          <span>{t.discovery.showingCount.replace('{count}', String(totalCount))}</span>
        </div>
      )}
    </div>
  );
}
