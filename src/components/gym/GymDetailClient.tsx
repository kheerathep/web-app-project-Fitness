'use client';

import React, { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  Check,
  Clock,
  ExternalLink,
  Globe,
  MapPin,
  Navigation,
  Phone,
  Share2,
  Ticket,
} from 'lucide-react';
import type { GymDTO, RatingBreakdown } from '@/types/domain';
import { useLanguage } from '@/contexts/LanguageContext';
import { RatingStars } from './RatingStars';
import { FavoriteButton } from './FavoriteButton';
import { CompareToggle } from './CompareToggle';
import { BookingModal } from './BookingModal';
import { ReviewSection } from './ReviewSection';
import {
  formatFullPrice,
  getAmenityIcon,
  getDirectionsUrl,
  getDistrictLabel,
  toCompareSummary,
} from './gym-helpers';

const LeafletMap = dynamic(() => import('./LeafletMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-64 w-full items-center justify-center rounded-xl bg-neutral-100 text-xs font-semibold text-neutral-500 animate-pulse">
      Loading map...
    </div>
  ),
});

interface GymDetailClientProps {
  gymId: string;
}

export function GymDetailClient({ gymId }: GymDetailClientProps) {
  const { lang, t, pickLocalized } = useLanguage();

  const [gym, setGym] = useState<GymDTO | null>(null);
  const [breakdown, setBreakdown] = useState<RatingBreakdown | undefined>(undefined);
  const [isFavorited, setIsFavorited] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState<string | null>(null);

  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedPlanName, setSelectedPlanName] = useState<string | undefined>(undefined);
  const [copiedShare, setCopiedShare] = useState(false);

  const fetchGym = useCallback(async () => {
    setLoading(true);
    setNotFoundError(null);
    try {
      const res = await fetch(`/api/gyms/${encodeURIComponent(gymId)}`, {
        cache: 'no-store',
      });
      const json = await res.json();
      if (!res.ok || !json?.success || !json.data?.gym) {
        setNotFoundError(json?.error || 'Gym not found');
        return;
      }
      setGym(json.data.gym);
      setBreakdown(json.data.ratingBreakdown);
      setIsFavorited(Boolean(json.data.isFavorited));
    } catch {
      setNotFoundError(t.common.error);
    } finally {
      setLoading(false);
    }
  }, [gymId, t.common.error]);

  useEffect(() => {
    fetchGym();
  }, [fetchGym]);

  const handleRatingUpdated = useCallback((nextBreakdown: RatingBreakdown) => {
    setBreakdown(nextBreakdown);
    setGym((prev) =>
      prev
        ? { ...prev, ratingAvg: nextBreakdown.average, reviewsCount: nextBreakdown.total }
        : prev
    );
  }, []);

  function openBooking(planName?: string) {
    setSelectedPlanName(planName);
    setBookingOpen(true);
  }

  async function handleShare() {
    try {
      const url = window.location.href;
      if (navigator.share) {
        await navigator.share({
          title: gym ? pickLocalized(gym.name) : 'NakhonFit Gym',
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        setCopiedShare(true);
        setTimeout(() => setCopiedShare(false), 1800);
      }
    } catch {
      // User dismissed share sheet
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-pulse">
        <div className="h-6 w-40 rounded bg-neutral-200" />
        <div className="mt-4 h-[340px] w-full rounded-3xl bg-neutral-200 sm:h-[420px]" />
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="h-40 rounded-2xl bg-neutral-200" />
            <div className="h-64 rounded-2xl bg-neutral-200" />
          </div>
          <div className="h-80 rounded-2xl bg-neutral-200" />
        </div>
      </div>
    );
  }

  if (notFoundError || !gym) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertTriangle className="h-7 w-7" />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold text-neutral-950">
          {notFoundError || 'Gym not found'}
        </h1>
        <p className="mt-2 text-sm text-neutral-600">{t.discovery.noResultsBody}</p>
        <Link
          href="/map"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-neutral-950 px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-red-600"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.gymDetail.backToExplore}
        </Link>
      </div>
    );
  }

  const name = pickLocalized(gym.name);
  const address = pickLocalized(gym.address);
  const districtLabel = getDistrictLabel(gym.district, pickLocalized);
  const coverImage = gym.coverImageUrl || gym.thumbnailUrl || '/images/gyms/gym-1-cover.jpg';
  const displayRating = breakdown?.average ?? gym.ratingAvg;
  const displayCount = breakdown?.total ?? gym.reviewsCount;
  const directionsUrl = getDirectionsUrl(gym.lat, gym.lng, name);

  return (
    <div className="pb-20">
      {/* Status moderation banners for owner/admin preview */}
      {gym.status === 'PENDING' && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs font-bold text-amber-800">
          {t.gymDetail.pendingBanner}
        </div>
      )}
      {gym.status === 'REJECTED' && (
        <div className="border-b border-red-200 bg-red-50 px-4 py-2.5 text-center text-xs font-bold text-red-800">
          {t.gymDetail.rejectedBanner}
          {gym.rejectionReason ? ` — ${gym.rejectionReason}` : ''}
        </div>
      )}

      {/* Hero Cover */}
      <div className="relative h-[340px] w-full overflow-hidden bg-neutral-950 sm:h-[420px] lg:h-[460px]">
        <img
          src={coverImage}
          alt={name}
          className="h-full w-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/45 to-neutral-950/20" />

        <div className="absolute inset-0 mx-auto flex max-w-7xl flex-col justify-between px-4 py-6 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/map"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-bold text-neutral-900 backdrop-blur-sm transition-colors hover:bg-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t.gymDetail.backToExplore}
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-neutral-950/60 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-sm transition-colors hover:bg-neutral-950"
              >
                {copiedShare ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Share2 className="h-3.5 w-3.5" />
                )}
                <span>{copiedShare ? 'Copied!' : 'Share'}</span>
              </button>
            </div>
          </div>

          {/* Hero Bottom Title Bar */}
          <div className="space-y-3 text-white">
            <div className="flex flex-wrap items-center gap-2">
              {gym.verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-neutral-950">
                  <BadgeCheck className="h-3.5 w-3.5 text-red-600" />
                  {t.gymDetail.verifiedBadge}
                </span>
              )}
              {gym.is24Hours && (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white">
                  <Clock className="h-3.5 w-3.5" />
                  {t.discovery.open24h}
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                <MapPin className="h-3.5 w-3.5 text-red-400" />
                {districtLabel}
              </span>
            </div>

            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
                  {name}
                </h1>
                <div className="mt-2.5 flex flex-wrap items-center gap-4 text-sm text-neutral-200">
                  <a
                    href="#reviews"
                    className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 backdrop-blur-sm hover:bg-white/25"
                  >
                    <span className="font-extrabold text-white tabular-nums">
                      ★ {displayRating > 0 ? displayRating.toFixed(1) : 'New'}
                    </span>
                    <span className="text-xs text-neutral-200 tabular-nums">
                      ({displayCount} {t.discovery.reviews})
                    </span>
                  </a>
                  <span className="text-xs sm:text-sm">{address}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <FavoriteButton
                  gymId={gym.id}
                  initialFavorited={isFavorited}
                  onToggle={setIsFavorited}
                  variant="pill"
                />
                <CompareToggle gym={toCompareSummary(gym)} variant="pill" />
                <button
                  type="button"
                  onClick={() => openBooking()}
                  className="inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-red-600/30 transition-colors hover:bg-red-700"
                >
                  <Ticket className="h-4 w-4" />
                  {t.gymDetail.bookFreeTrial}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="mx-auto mt-8 grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
        {/* Left Main Column */}
        <div className="space-y-8 lg:col-span-2">
          {/* Overview */}
          <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-extrabold tracking-tight text-neutral-950">
              {t.gymDetail.overview}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-neutral-700 sm:text-base">
              {pickLocalized(gym.description)}
            </p>
            {gym.tags && gym.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {gym.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-700"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* Membership Plans */}
          <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-extrabold tracking-tight text-neutral-950">
                {t.gymDetail.plans}
              </h2>
              <span className="text-xs font-semibold text-neutral-500">
                {t.discovery.startingFrom}{' '}
                <strong className="text-neutral-950">
                  {formatFullPrice(gym.startingPrice, gym.priceUnit, lang)}
                </strong>
              </span>
            </div>

            {gym.plans && gym.plans.length > 0 ? (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {gym.plans.map((plan, idx) => {
                  const pName = pickLocalized(plan.name);
                  return (
                    <div
                      key={`${pName}-${idx}`}
                      className="group flex flex-col justify-between rounded-2xl border border-neutral-200 bg-neutral-50 p-5 transition-all hover:border-red-500 hover:bg-white hover:shadow-md"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-base font-extrabold text-neutral-950">{pName}</h3>
                          <span className="rounded-full bg-neutral-950 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                            {plan.duration === 'day' ? t.discovery.perDay : t.discovery.perMonth}
                          </span>
                        </div>
                        <p className="mt-2 text-2xl font-extrabold tracking-tight text-red-600 tabular-nums">
                          {pickLocalized(plan.price) ||
                            formatFullPrice(plan.priceNumeric, plan.duration, lang)}
                        </p>

                        {plan.perks && plan.perks.length > 0 && (
                          <ul className="mt-4 space-y-2 border-t border-neutral-200 pt-3">
                            {plan.perks.map((perk, pIdx) => (
                              <li
                                key={pIdx}
                                className="flex items-start gap-2 text-xs font-medium text-neutral-700"
                              >
                                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600" />
                                <span>{pickLocalized(perk)}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => openBooking(pName)}
                        className="mt-5 w-full rounded-full bg-neutral-950 py-2.5 text-xs font-bold text-white transition-colors group-hover:bg-red-600"
                      >
                        {t.gymDetail.bookFreeTrial}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-xl border border-neutral-200 bg-neutral-50 p-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-bold text-neutral-950">
                    {t.discovery.startingFrom}{' '}
                    {formatFullPrice(gym.startingPrice, gym.priceUnit, lang)}
                  </p>
                  <p className="text-xs text-neutral-600">{t.booking.modalSubtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => openBooking('Free Trial Pass')}
                  className="rounded-full bg-red-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-red-700"
                >
                  {t.gymDetail.bookFreeTrial}
                </button>
              </div>
            )}
          </section>

          {/* Facilities & Amenities */}
          {gym.amenities && gym.amenities.length > 0 && (
            <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-extrabold tracking-tight text-neutral-950">
                {t.gymDetail.amenities}
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2 sm:grid-cols-3 sm:gap-3">
                {gym.amenities.map((amenity) => (
                  <div
                    key={amenity.key}
                    className="flex min-w-0 items-center gap-3 rounded-xl border border-neutral-100 bg-neutral-50 p-3 sm:p-3.5"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-red-600 shadow-sm sm:h-9 sm:w-9">
                      {getAmenityIcon(amenity.key, 'h-4 w-4')}
                    </span>
                    <span className="min-w-0 text-sm font-bold leading-snug text-neutral-900">
                      {pickLocalized(amenity.name)}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Reviews */}
          <ReviewSection
            gymId={gym.id}
            initialBreakdown={breakdown}
            onRatingUpdated={handleRatingUpdated}
          />
        </div>

        {/* Right Sticky Sidebar */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          {/* Quick Trial Card */}
          <div className="rounded-2xl border border-neutral-900 bg-neutral-950 p-6 text-white shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-neutral-400">
                  {t.discovery.startingFrom}
                </p>
                <p className="mt-0.5 text-3xl font-extrabold tabular-nums">
                  {formatFullPrice(gym.startingPrice, gym.priceUnit, lang)}
                </p>
              </div>
              <RatingStars rating={displayRating} size="sm" showValue className="rounded-full bg-white px-2.5 py-1" />
            </div>

            <button
              type="button"
              onClick={() => openBooking()}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-red-600 py-3 text-sm font-extrabold text-white transition-colors hover:bg-red-700"
            >
              <Ticket className="h-4 w-4" />
              {t.gymDetail.bookFreeTrial}
            </button>
            <p className="mt-2.5 text-center text-[11px] text-neutral-400">
              {t.booking.modalSubtitle}
            </p>
          </div>

          {/* Opening Hours */}
          <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-neutral-950">
                <Clock className="h-4 w-4 text-red-600" />
                {t.gymDetail.openingHours}
              </h3>
              {gym.openingHours?.status && (
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  {pickLocalized(gym.openingHours.status)}
                </span>
              )}
            </div>

            {gym.openingHours?.days && gym.openingHours.days.length > 0 ? (
              <ul className="mt-4 space-y-2 text-xs">
                {gym.openingHours.days.map((row, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between gap-3 border-b border-neutral-100 pb-2 last:border-0 last:pb-0"
                  >
                    <span className="font-semibold text-neutral-700">
                      {pickLocalized(row.day)}
                    </span>
                    <span className="font-bold text-neutral-950 tabular-nums">
                      {pickLocalized(row.time)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-xs font-medium text-neutral-600">
                {gym.is24Hours ? t.discovery.open24h : 'Check with gym front desk'}
              </p>
            )}
          </div>

          {/* Contact & Directions */}
          <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-extrabold text-neutral-950">
              {t.gymDetail.location} & {t.gymDetail.contact}
            </h3>
            <p className="mt-2.5 flex items-start gap-2 text-xs leading-relaxed text-neutral-600">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>{address}</span>
            </p>

            {gym.contact && gym.contact !== '-' && (
              <a
                href={`tel:${gym.contact.replace(/[^\d+]/g, '')}`}
                className="mt-3 flex items-center gap-2 text-xs font-bold text-neutral-900 hover:text-red-600"
              >
                <Phone className="h-4 w-4 text-neutral-400" />
                <span>{gym.contact}</span>
              </a>
            )}

            {gym.website && (
              <a
                href={gym.website}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 flex items-center gap-2 text-xs font-bold text-neutral-900 hover:text-red-600"
              >
                <Globe className="h-4 w-4 text-neutral-400" />
                <span className="truncate">{t.gymDetail.visitWebsite}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            )}

            <div className="mt-4 h-52 overflow-hidden rounded-xl border border-neutral-200">
              <LeafletMap gyms={[gym]} singleMode heightClassName="h-full w-full" />
            </div>

            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-neutral-300 bg-white py-2.5 text-xs font-bold text-neutral-900 transition-colors hover:border-neutral-950 hover:bg-neutral-50"
            >
              <Navigation className="h-3.5 w-3.5 text-red-600" />
              {t.gymDetail.getDirections}
            </a>
          </div>
        </aside>
      </div>

      <BookingModal
        gym={gym}
        open={bookingOpen}
        initialPlanName={selectedPlanName}
        onClose={() => setBookingOpen(false)}
      />
    </div>
  );
}
