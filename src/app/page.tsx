'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  ArrowRight,
  Building2,
  Clock,
  MapPin,
  Navigation,
  QrCode,
  Search,
  Sparkles,
  Ticket,
} from 'lucide-react';
import type { GymDTO } from '@/types/domain';
import { useLanguage } from '@/contexts/LanguageContext';
import { GymCard, GymCardSkeleton } from '@/components/gym/GymCard';
import { BookingModal } from '@/components/gym/BookingModal';
import { DISTRICT_LIST } from '@/components/gym/gym-helpers';

const FEATURED_DISTRICTS = [
  {
    value: 'Mueang Nakhon Pathom',
    image: '/images/gyms/gym-1-thumb.jpg',
    fallbackCount: '8+ Gyms',
  },
  {
    value: 'Salaya',
    image: '/images/gyms/gym-2-thumb.jpg',
    fallbackCount: '3+ Gyms',
  },
  {
    value: 'Sam Phran',
    image: '/images/gyms/gym-3-thumb.jpg',
    fallbackCount: '2+ Gyms',
  },
  {
    value: 'Nakhon Chai Si',
    image: '/images/gyms/gym-4-thumb.jpg',
    fallbackCount: '1+ Gym',
  },
  {
    value: 'Don Tum',
    image: '/images/gyms/gym-5-thumb.jpg',
    fallbackCount: '1+ Gym',
  },
];

export default function HomePage() {
  const router = useRouter();
  const { status: authStatus } = useSession();
  const { t, pickLocalized } = useLanguage();

  const [query, setQuery] = useState('');
  const [gyms, setGyms] = useState<GymDTO[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [bookingGym, setBookingGym] = useState<GymDTO | null>(null);

  useEffect(() => {
    let active = true;
    async function loadTopGyms() {
      setLoading(true);
      try {
        const res = await fetch('/api/gyms?sort=rating_desc&limit=6', {
          cache: 'no-store',
        });
        if (!res.ok) return;
        const json = await res.json();
        if (active && json?.success && Array.isArray(json.data)) {
          setGyms(json.data);
        }
      } catch {
        // Keep empty gracefully if DB unavailable during build/startup
      } finally {
        if (active) setLoading(false);
      }
    }
    loadTopGyms();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (authStatus !== 'authenticated') {
      setFavoriteIds(new Set());
      return;
    }
    let active = true;
    fetch('/api/favorites', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json?.success && Array.isArray(json.data?.gymIds)) {
          setFavoriteIds(new Set(json.data.gymIds));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [authStatus]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/map?q=${encodeURIComponent(trimmed)}` : '/map');
  }

  function handleFavoriteToggle(gymId: string, favorited: boolean) {
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (favorited) next.add(gymId);
      else next.delete(gymId);
      return next;
    });
  }

  return (
    <div className="bg-[#F9FAFB]">
      {/* Editorial Hero */}
      <section className="relative overflow-hidden bg-neutral-950 text-white">
        <img
          src="/images/gyms/gym-1-cover.jpg"
          alt="Nakhon Pathom fitness club"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-950/75 via-neutral-950/70 to-neutral-950/95" />

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pb-24 sm:pt-24 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-neutral-100 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-red-500" />
              {t.hero.eyebrow}
            </span>

            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              {t.hero.title}{' '}
              <span className="text-red-500">{t.hero.titleAccent}</span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-neutral-300 sm:text-lg">
              {t.hero.subtitle}
            </p>

            {/* Discovery Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-8 flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.hero.searchPlaceholder}
                  className="h-12 w-full rounded-xl bg-transparent pl-11 pr-4 text-sm font-medium text-neutral-950 placeholder:text-neutral-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-red-600 px-6 text-sm font-extrabold text-white transition-colors hover:bg-red-700"
              >
                <span>{t.hero.searchButton}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Quick Filter Chips */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Link
                href="/map?is24Hours=true"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-sm transition-colors hover:border-red-500 hover:bg-red-600"
              >
                <Clock className="h-3.5 w-3.5" />
                24/7
              </Link>
              <Link
                href="/map?maxPrice=1000"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-sm transition-colors hover:border-red-500 hover:bg-red-600"
              >
                Under ฿1,000
              </Link>
              <Link
                href="/map?district=Salaya"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-sm transition-colors hover:border-red-500 hover:bg-red-600"
              >
                <MapPin className="h-3.5 w-3.5" />
                Salaya
              </Link>
              <Link
                href="/map?nearMe=true"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-sm transition-colors hover:border-red-500 hover:bg-red-600"
              >
                <Navigation className="h-3.5 w-3.5" />
                {t.map.useMyLocation}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="border-b border-neutral-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-neutral-100 px-4 sm:px-6 lg:grid-cols-4 lg:divide-x lg:px-8">
          <div className="py-6 pr-4 lg:px-6 lg:first:pl-0">
            <p className="text-3xl font-extrabold tracking-tight text-neutral-950 tabular-nums">
              16<span className="text-red-600">+</span>
            </p>
            <p className="mt-1 text-xs font-bold uppercase tracking-wider text-neutral-500">
              {t.hero.statsGyms}
            </p>
          </div>
          <div className="py-6 pl-4 lg:px-6">
            <p className="text-3xl font-extrabold tracking-tight text-neutral-950 tabular-nums">
              5
            </p>
            <p className="mt-1 text-xs font-bold uppercase tracking-wider text-neutral-500">
              {t.hero.statsDistricts}
            </p>
          </div>
          <div className="border-t border-neutral-100 py-6 pr-4 lg:border-t-0 lg:px-6">
            <p className="text-3xl font-extrabold tracking-tight text-neutral-950 tabular-nums">
              24<span className="text-red-600">/7</span>
            </p>
            <p className="mt-1 text-xs font-bold uppercase tracking-wider text-neutral-500">
              {t.hero.statsOpen24}
            </p>
          </div>
          <div className="border-t border-neutral-100 py-6 pl-4 lg:border-t-0 lg:px-6">
            <p className="text-3xl font-extrabold tracking-tight text-neutral-950">
              QR <span className="text-red-600">Pass</span>
            </p>
            <p className="mt-1 text-xs font-bold uppercase tracking-wider text-neutral-500">
              Free Trial Pass
            </p>
          </div>
        </div>
      </section>

      {/* Trending / Top-Rated Gyms */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-red-600">
              {t.discovery.sortRating}
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-3xl">
              {t.discovery.featuredTitle}
            </h2>
            <p className="mt-1 text-sm text-neutral-600">{t.discovery.featuredSubtitle}</p>
          </div>
          <Link
            href="/map"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-neutral-900 transition-colors hover:border-neutral-950 hover:bg-neutral-950 hover:text-white"
          >
            {t.hero.ctaMap}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            Array.from({ length: 6 }, (_, i) => <GymCardSkeleton key={i} />)
          ) : gyms.length > 0 ? (
            gyms.map((gym) => (
              <GymCard
                key={gym.id}
                gym={gym}
                isFavorited={favoriteIds.has(gym.id)}
                onFavoriteToggle={handleFavoriteToggle}
                onBookTrial={setBookingGym}
              />
            ))
          ) : (
            <div className="col-span-full rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center">
              <p className="text-sm font-bold text-neutral-900">{t.discovery.noResultsTitle}</p>
              <Link
                href="/map"
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-neutral-950 px-5 py-2 text-xs font-bold text-white hover:bg-red-600"
              >
                {t.hero.ctaMap}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* District Explorer */}
      <section className="border-y border-neutral-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-red-600">
                {t.discovery.district}
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-3xl">
                Explore by District
              </h2>
            </div>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {FEATURED_DISTRICTS.map((item) => {
              const info = DISTRICT_LIST.find((d) => d.value === item.value);
              const label = info ? pickLocalized(info.label) : item.value;
              return (
                <Link
                  key={item.value}
                  href={`/map?district=${encodeURIComponent(item.value)}`}
                  className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-neutral-950 sm:aspect-[3/4]"
                >
                  <img
                    src={item.image}
                    alt={label}
                    loading="lazy"
                    className="h-full w-full object-cover opacity-75 transition-transform duration-500 group-hover:scale-110 group-hover:opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/90 via-neutral-950/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-red-400">
                      {item.fallbackCount}
                    </p>
                    <h3 className="mt-0.5 text-base font-extrabold leading-snug">{label}</h3>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-[11px] font-bold uppercase tracking-widest text-red-600">
            Guest-Friendly Booking
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-3xl">
            How It Works
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-neutral-600">
            {t.booking.modalSubtitle}
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              step: '01',
              icon: <Search className="h-5 w-5" />,
              title: 'Discover & Compare',
              body: 'Filter gyms on our live Nakhon Pathom map by price, 24/7 access, amenities, and distance.',
            },
            {
              step: '02',
              icon: <Ticket className="h-5 w-5" />,
              title: 'Reserve Without an Account',
              body: 'Pick your preferred plan, date, and time slot in seconds. Guests and members welcome.',
            },
            {
              step: '03',
              icon: <QrCode className="h-5 w-5" />,
              title: 'Flash Your QR Pass',
              body: 'Show your instant NF-XXXXXX ticket at the front desk to check in and start training.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  {item.icon}
                </span>
                <span className="font-mono text-xs font-extrabold text-neutral-300">
                  {item.step}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-neutral-950">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Partner With Us CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-neutral-950 px-6 py-12 text-white shadow-xl sm:px-12 sm:py-16">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-red-600/20 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-red-400">
                <Building2 className="h-3.5 w-3.5" />
                Gym Partners
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Own a gym in Nakhon Pathom?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-neutral-300 sm:text-base">
                List your facility, receive verified trial bookings, and scan visitor QR passes
                directly from the Partner Portal.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/register?role=GYM_OWNER"
                className="inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-sm font-extrabold text-white transition-colors hover:bg-red-700"
              >
                Partner With Us
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/bookings/track"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10"
              >
                {t.nav.trackBooking}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <BookingModal
        gym={bookingGym}
        open={Boolean(bookingGym)}
        onClose={() => setBookingGym(null)}
      />
    </div>
  );
}
