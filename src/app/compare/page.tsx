'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Check,
  Clock,
  MapPin,
  Minus,
  Phone,
  Scale,
  Ticket,
  Trash2,
  X,
} from 'lucide-react';
import type { GymDTO } from '@/types/domain';
import { useCompare } from '@/contexts/CompareContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { RatingStars } from '@/components/gym/RatingStars';
import { BookingModal } from '@/components/gym/BookingModal';
import {
  AMENITY_CATALOG,
  formatFullPrice,
  getAmenityIcon,
  getDistrictLabel,
} from '@/components/gym/gym-helpers';

export default function ComparePage() {
  const { ids, remove, clear } = useCompare();
  const { lang, t, pickLocalized } = useLanguage();

  const [gyms, setGyms] = useState<GymDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [bookingGym, setBookingGym] = useState<GymDTO | null>(null);

  useEffect(() => {
    if (ids.length === 0) {
      setGyms([]);
      setLoading(false);
      return;
    }

    let active = true;
    async function loadDetails() {
      setLoading(true);
      try {
        const results = await Promise.all(
          ids.map(async (id) => {
            try {
              const res = await fetch(`/api/gyms/${encodeURIComponent(id)}`, {
                cache: 'no-store',
              });
              if (!res.ok) return null;
              const json = await res.json();
              return json?.success && json.data?.gym ? (json.data.gym as GymDTO) : null;
            } catch {
              return null;
            }
          })
        );
        if (active) {
          setGyms(results.filter((g): g is GymDTO => Boolean(g)));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDetails();
    return () => {
      active = false;
    };
  }, [ids]);

  const bestValueId = useMemo(() => {
    if (gyms.length < 2) return null;
    // Compare monthly gyms against each other if all same unit, else lowest raw starting price among monthly/day cleanly
    const sameUnit = gyms.every((g) => g.priceUnit === gyms[0].priceUnit);
    if (!sameUnit) return null;
    const sorted = [...gyms].sort((a, b) => a.startingPrice - b.startingPrice);
    if (sorted[0].startingPrice === sorted[1].startingPrice) return null;
    return sorted[0].id;
  }, [gyms]);

  const topRatedId = useMemo(() => {
    if (gyms.length < 2) return null;
    const sorted = [...gyms].sort((a, b) => b.ratingAvg - a.ratingAvg);
    if (sorted[0].ratingAvg <= 0 || sorted[0].ratingAvg === sorted[1].ratingAvg) return null;
    return sorted[0].id;
  }, [gyms]);

  if (!loading && gyms.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-neutral-950 text-white shadow-lg">
          <Scale className="h-8 w-8 text-red-500" />
        </span>
        <h1 className="mt-6 text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-3xl">
          {t.compare.emptyTitle}
        </h1>
        <p className="mt-2 text-sm text-neutral-600">{t.compare.emptyBody}</p>
        <Link
          href="/map"
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-sm font-extrabold text-white transition-colors hover:bg-red-700"
        >
          {t.compare.browseGyms}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-red-600">
            Side-by-Side
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-neutral-950">
            {t.compare.title}
          </h1>
          <p className="mt-1 text-sm text-neutral-600">{t.compare.subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/map"
            className="rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-neutral-800 hover:border-neutral-950"
          >
            + {t.compare.browseGyms}
          </Link>
          <button
            type="button"
            onClick={clear}
            className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {t.compare.clear}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="mt-8 grid gap-4 md:grid-cols-3 animate-pulse">
          {ids.map((id) => (
            <div key={id} className="h-96 rounded-2xl bg-neutral-200" />
          ))}
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-neutral-200 bg-white shadow-sm">
          <table className="w-full min-w-[680px] table-fixed border-collapse text-left">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50/80">
                <th className="w-44 p-5 align-top text-xs font-bold uppercase tracking-wider text-neutral-500">
                  {t.compare.attribute}
                </th>
                {gyms.map((gym) => {
                  const name = pickLocalized(gym.name);
                  const isBestValue = gym.id === bestValueId;
                  const isTopRated = gym.id === topRatedId;
                  return (
                    <th key={gym.id} className="p-5 align-top">
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => remove(gym.id)}
                          aria-label={`Remove ${name}`}
                          className="absolute right-2 top-2 z-10 inline-flex h-7 w-7 items-center justify-center rounded-full bg-neutral-950/75 text-white backdrop-blur-sm hover:bg-red-600"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                        <Link
                          href={`/gyms/${gym.slug || gym.id}`}
                          className="block overflow-hidden rounded-xl bg-neutral-100"
                        >
                          <img
                            src={gym.thumbnailUrl || gym.coverImageUrl}
                            alt={name}
                            className="h-40 w-full object-cover transition-transform duration-300 hover:scale-105"
                          />
                        </Link>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {isBestValue && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            <Award className="h-3 w-3" />
                            {t.compare.bestValue}
                          </span>
                        )}
                        {isTopRated && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-600">
                            <Award className="h-3 w-3" />
                            {t.compare.topRated}
                          </span>
                        )}
                      </div>

                      <Link
                        href={`/gyms/${gym.slug || gym.id}`}
                        className="mt-1.5 block text-base font-extrabold text-neutral-950 hover:text-red-600"
                      >
                        {name}
                      </Link>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-neutral-100 text-sm">
              {/* Price */}
              <tr>
                <td className="bg-neutral-50/40 p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">
                  {t.compare.price}
                </td>
                {gyms.map((gym) => (
                  <td key={gym.id} className="p-4">
                    <span
                      className={`text-lg font-extrabold tabular-nums ${
                        gym.id === bestValueId ? 'text-emerald-700' : 'text-neutral-950'
                      }`}
                    >
                      {formatFullPrice(gym.startingPrice, gym.priceUnit, lang)}
                    </span>
                  </td>
                ))}
              </tr>

              {/* Rating */}
              <tr>
                <td className="bg-neutral-50/40 p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">
                  {t.compare.rating}
                </td>
                {gyms.map((gym) => (
                  <td key={gym.id} className="p-4">
                    <RatingStars
                      rating={gym.ratingAvg}
                      size="sm"
                      showValue
                      reviewCount={gym.reviewsCount}
                    />
                  </td>
                ))}
              </tr>

              {/* District */}
              <tr>
                <td className="bg-neutral-50/40 p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">
                  {t.compare.district}
                </td>
                {gyms.map((gym) => (
                  <td key={gym.id} className="p-4 font-semibold text-neutral-800">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-red-600" />
                      {getDistrictLabel(gym.district, pickLocalized)}
                    </span>
                  </td>
                ))}
              </tr>

              {/* Verified */}
              <tr>
                <td className="bg-neutral-50/40 p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">
                  {t.compare.verified}
                </td>
                {gyms.map((gym) => (
                  <td key={gym.id} className="p-4">
                    {gym.verified ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-neutral-950 px-2.5 py-0.5 text-xs font-bold text-white">
                        <BadgeCheck className="h-3.5 w-3.5 text-red-400" />
                        {t.common.yes}
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-neutral-400">{t.common.no}</span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Hours / 24/7 */}
              <tr>
                <td className="bg-neutral-50/40 p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">
                  {t.compare.hours}
                </td>
                {gyms.map((gym) => (
                  <td key={gym.id} className="p-4">
                    {gym.is24Hours ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-bold text-white">
                        <Clock className="h-3.5 w-3.5" />
                        {t.discovery.open24h}
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-neutral-700">
                        {(() => {
                          const firstDay = gym.openingHours?.days?.[0];
                          const timeLabel = firstDay?.time ? pickLocalized(firstDay.time) : '';
                          if (timeLabel) {
                            const dayLabel = pickLocalized(firstDay.day);
                            return dayLabel ? `${dayLabel} · ${timeLabel}` : timeLabel;
                          }
                          return pickLocalized(gym.openingHours?.status) || '-';
                        })()}
                      </span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Plans */}
              <tr>
                <td className="bg-neutral-50/40 p-4 align-top text-xs font-bold uppercase tracking-wider text-neutral-500">
                  {t.gymDetail.plans}
                </td>
                {gyms.map((gym) => (
                  <td key={gym.id} className="p-4 align-top">
                    {gym.plans && gym.plans.length > 0 ? (
                      <ul className="space-y-1.5 text-xs">
                        {gym.plans.slice(0, 4).map((p, idx) => (
                          <li key={idx} className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-neutral-700">
                              {pickLocalized(p.name)}
                            </span>
                            <span className="shrink-0 font-bold text-neutral-950 tabular-nums">
                              {formatFullPrice(p.priceNumeric, p.duration, lang)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className="text-xs text-neutral-400">-</span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Contact */}
              <tr>
                <td className="bg-neutral-50/40 p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">
                  {t.compare.contact}
                </td>
                {gyms.map((gym) => (
                  <td key={gym.id} className="p-4 text-xs font-semibold text-neutral-800">
                    {gym.contact && gym.contact !== '-' ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-neutral-400" />
                        {gym.contact}
                      </span>
                    ) : (
                      <span className="text-neutral-400">-</span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Amenities Matrix Section Header */}
              <tr className="bg-neutral-100/80">
                <td
                  colSpan={gyms.length + 1}
                  className="px-4 py-2.5 text-[11px] font-extrabold uppercase tracking-widest text-neutral-600"
                >
                  {t.compare.amenities}
                </td>
              </tr>

              {AMENITY_CATALOG.map((item) => (
                <tr key={item.key}>
                  <td className="bg-neutral-50/40 px-4 py-3 text-xs font-semibold text-neutral-700">
                    <span className="inline-flex items-center gap-2">
                      {getAmenityIcon(item.key, 'h-3.5 w-3.5 text-neutral-500')}
                      {pickLocalized(item.label)}
                    </span>
                  </td>
                  {gyms.map((gym) => {
                    const hasAmenity =
                      gym.amenities?.some((a) => a.key === item.key) ||
                      (item.key === '24hr' && gym.is24Hours);
                    return (
                      <td key={gym.id} className="px-4 py-3">
                        {hasAmenity ? (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        ) : (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-neutral-100 text-neutral-300">
                            <Minus className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}

              {/* Action Row */}
              <tr className="bg-neutral-50">
                <td className="p-4" />
                {gyms.map((gym) => (
                  <td key={gym.id} className="p-4">
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => setBookingGym(gym)}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-red-600 px-4 py-2.5 text-xs font-extrabold text-white transition-colors hover:bg-red-700"
                      >
                        <Ticket className="h-3.5 w-3.5" />
                        {t.discovery.bookTrial}
                      </button>
                      <Link
                        href={`/gyms/${gym.slug || gym.id}`}
                        className="inline-flex w-full items-center justify-center rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-neutral-800 hover:border-neutral-950"
                      >
                        {t.discovery.viewDetails}
                      </Link>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      <BookingModal
        gym={bookingGym}
        open={Boolean(bookingGym)}
        onClose={() => setBookingGym(null)}
      />
    </div>
  );
}
