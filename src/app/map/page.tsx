'use client';

import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { List, Map as MapIcon, RotateCcw } from 'lucide-react';
import type { AmenityKey, GymDTO, PriceUnit } from '@/types/domain';
import type { GymSortOption } from '@/types/api';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCompare } from '@/contexts/CompareContext';
import { GymCard, GymCardSkeleton } from '@/components/gym/GymCard';
import { GymFilters, type GymFilterState } from '@/components/gym/GymFilters';
import { BookingModal } from '@/components/gym/BookingModal';
import type { UserLocationPoint } from '@/components/gym/LeafletMap';

const LeafletMap = dynamic(() => import('@/components/gym/LeafletMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[420px] w-full items-center justify-center bg-neutral-100 text-sm font-semibold text-neutral-500 animate-pulse">
      Loading map...
    </div>
  ),
});

const DEFAULT_FILTERS: GymFilterState = {
  q: '',
  district: '',
  maxPrice: '',
  priceUnit: '',
  amenities: [],
  is24Hours: false,
  verified: false,
  sort: 'featured',
  radiusKm: '15',
};

function parseInitialFilters(params: URLSearchParams): GymFilterState {
  const amenitiesParam = params.get('amenities') || '';
  const amenities = amenitiesParam
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean) as AmenityKey[];
  const priceUnit = params.get('priceUnit');
  const sort = params.get('sort') as GymSortOption | null;
  const validSorts: GymSortOption[] = [
    'featured',
    'rating_desc',
    'price_asc',
    'price_desc',
    'nearest',
    'newest',
  ];

  return {
    q: params.get('q') || '',
    district: params.get('district') || '',
    maxPrice: params.get('maxPrice') || '',
    priceUnit: priceUnit === 'day' || priceUnit === 'month' ? (priceUnit as PriceUnit) : '',
    amenities,
    is24Hours: params.get('is24Hours') === 'true',
    verified: params.get('verified') === 'true',
    sort: sort && validSorts.includes(sort) ? sort : 'featured',
    radiusKm: params.get('radiusKm') || '15',
  };
}

function MapDiscoveryContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { status: authStatus } = useSession();
  const { t } = useLanguage();
  const { ids: compareIds } = useCompare();

  const [filters, setFilters] = useState<GymFilterState>(() =>
    parseInitialFilters(new URLSearchParams(searchParams.toString()))
  );
  const [debouncedQuery, setDebouncedQuery] = useState(filters.q);

  const [gyms, setGyms] = useState<GymDTO[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());

  const [userLocation, setUserLocation] = useState<UserLocationPoint | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const [hoveredGymId, setHoveredGymId] = useState<string | null>(null);
  const [selectedGymId, setSelectedGymId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const [bookingGym, setBookingGym] = useState<GymDTO | null>(null);

  const didAutoLocateRef = useRef(false);
  const listContainerRef = useRef<HTMLDivElement | null>(null);

  // Debounce text query
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(filters.q), 280);
    return () => clearTimeout(timer);
  }, [filters.q]);

  const requestLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationError(t.map.locationError);
      return;
    }
    setLocating(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const radiusNum = Number(filters.radiusKm) || 15;
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          radiusKm: radiusNum,
        });
        setFilters((prev) => ({
          ...prev,
          sort: 'nearest',
          radiusKm: prev.radiusKm || '15',
        }));
        setLocating(false);
      },
      () => {
        setLocationError(t.map.locationError);
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }, [filters.radiusKm, t.map.locationError]);

  // Honor ?nearMe=true from homepage chip
  useEffect(() => {
    if (searchParams.get('nearMe') === 'true' && !didAutoLocateRef.current) {
      didAutoLocateRef.current = true;
      requestLocation();
    }
  }, [searchParams, requestLocation]);

  // Sync userLocation radius when dropdown changes
  useEffect(() => {
    if (!userLocation) return;
    const radiusNum = filters.radiusKm ? Number(filters.radiusKm) : undefined;
    if (userLocation.radiusKm !== radiusNum) {
      setUserLocation((prev) => (prev ? { ...prev, radiusKm: radiusNum } : null));
    }
  }, [filters.radiusKm, userLocation]);

  // Load user favorites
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

  // Fetch gyms from API whenever filters or location change
  useEffect(() => {
    const controller = new AbortController();

    async function loadGyms() {
      setLoading(true);
      const qs = new URLSearchParams();
      if (debouncedQuery.trim()) qs.set('q', debouncedQuery.trim());
      if (filters.district) qs.set('district', filters.district);
      if (filters.maxPrice) qs.set('maxPrice', filters.maxPrice);
      if (filters.priceUnit) qs.set('priceUnit', filters.priceUnit);
      if (filters.amenities.length > 0) qs.set('amenities', filters.amenities.join(','));
      if (filters.is24Hours) qs.set('is24Hours', 'true');
      if (filters.verified) qs.set('verified', 'true');
      if (filters.sort) qs.set('sort', filters.sort);
      qs.set('limit', '50');

      if (userLocation) {
        qs.set('lat', String(userLocation.lat));
        qs.set('lng', String(userLocation.lng));
        if (filters.radiusKm) qs.set('radiusKm', filters.radiusKm);
      }

      // Update URL cleanly (shallow replace)
      const urlQs = new URLSearchParams(qs);
      urlQs.delete('limit');
      const nextUrl = urlQs.toString() ? `/map?${urlQs.toString()}` : '/map';
      router.replace(nextUrl, { scroll: false });

      try {
        const res = await fetch(`/api/gyms?${qs.toString()}`, {
          signal: controller.signal,
          cache: 'no-store',
        });
        if (!res.ok) return;
        const json = await res.json();
        if (json?.success && Array.isArray(json.data)) {
          setGyms(json.data);
          setTotal(typeof json.meta?.total === 'number' ? json.meta.total : json.data.length);
        }
      } catch (err) {
        if ((err as { name?: string })?.name !== 'AbortError') {
          setGyms([]);
          setTotal(0);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadGyms();
    return () => controller.abort();
  }, [
    debouncedQuery,
    filters.district,
    filters.maxPrice,
    filters.priceUnit,
    filters.amenities,
    filters.is24Hours,
    filters.verified,
    filters.sort,
    filters.radiusKm,
    userLocation,
    router,
  ]);

  function handleReset() {
    setFilters(DEFAULT_FILTERS);
    setUserLocation(null);
    setLocationError(null);
    setSelectedGymId(null);
  }

  function handleClearLocation() {
    setUserLocation(null);
    setLocationError(null);
    setFilters((prev) => ({
      ...prev,
      sort: prev.sort === 'nearest' ? 'featured' : prev.sort,
    }));
  }

  function handleFavoriteToggle(gymId: string, favorited: boolean) {
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (favorited) next.add(gymId);
      else next.delete(gymId);
      return next;
    });
  }

  const handleSelectGymFromMap = useCallback((gym: GymDTO) => {
    setSelectedGymId(gym.id);
    const el = document.getElementById(`map-gym-card-${gym.id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  return (
    <div className="relative flex flex-col lg:h-[calc(100vh-4rem)] lg:flex-row lg:overflow-hidden">
      {/* Left Pane: Filters + Gym Cards */}
      <div
        ref={listContainerRef}
        className={`w-full flex-col bg-[#F9FAFB] lg:flex lg:w-[54%] lg:overflow-y-auto xl:w-[52%] ${
          mobileView === 'map' ? 'hidden lg:flex' : 'flex'
        }`}
      >
        <div className="space-y-4 p-4 sm:p-5 lg:p-6">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950">
              {t.map.title}
            </h1>
            <p className="mt-0.5 text-xs text-neutral-600 sm:text-sm">{t.map.subtitle}</p>
          </div>

          <GymFilters
            filters={filters}
            onChange={setFilters}
            onReset={handleReset}
            onUseMyLocation={requestLocation}
            onClearLocation={handleClearLocation}
            hasLocation={Boolean(userLocation)}
            locating={locating}
            locationError={locationError}
            totalCount={loading ? undefined : total}
            compact
          />

          <div className="space-y-3 pb-20 lg:pb-6">
            {loading ? (
              Array.from({ length: 4 }, (_, i) => <GymCardSkeleton key={i} />)
            ) : gyms.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-14 text-center">
                <p className="text-base font-extrabold text-neutral-950">
                  {t.discovery.noResultsTitle}
                </p>
                <p className="mx-auto mt-1.5 max-w-sm text-xs text-neutral-600">
                  {t.discovery.noResultsBody}
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-neutral-950 px-5 py-2 text-xs font-bold text-white hover:bg-red-600"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t.discovery.resetFilters}
                </button>
              </div>
            ) : (
              gyms.map((gym) => (
                <div
                  key={gym.id}
                  id={`map-gym-card-${gym.id}`}
                  onClick={() => setSelectedGymId(gym.id)}
                >
                  <GymCard
                    gym={gym}
                    layout="horizontal"
                    isFavorited={favoriteIds.has(gym.id)}
                    onFavoriteToggle={handleFavoriteToggle}
                    onBookTrial={setBookingGym}
                    highlighted={hoveredGymId === gym.id || selectedGymId === gym.id}
                    onHoverStart={setHoveredGymId}
                    onHoverEnd={() => setHoveredGymId(null)}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Right Pane: Sticky Interactive Leaflet Map */}
      <div
        className={`relative w-full lg:block lg:h-full lg:w-[46%] lg:border-l lg:border-neutral-200 xl:w-[48%] ${
          mobileView === 'list' ? 'hidden lg:block' : 'block h-[calc(100vh-4rem)]'
        }`}
      >
        <LeafletMap
          gyms={gyms}
          selectedGymId={selectedGymId}
          hoveredGymId={hoveredGymId}
          onSelectGym={handleSelectGymFromMap}
          userLocation={userLocation}
          heightClassName="h-full w-full"
        />
      </div>

      {/* Mobile Floating List / Map Toggle Pill */}
      <div
        className={`fixed left-1/2 z-30 -translate-x-1/2 lg:hidden ${
          compareIds.length > 0 ? 'bottom-24' : 'bottom-6'
        }`}
      >
        <button
          type="button"
          onClick={() => setMobileView((prev) => (prev === 'list' ? 'map' : 'list'))}
          className="inline-flex items-center gap-2 rounded-full bg-neutral-950 px-5 py-2.5 text-xs font-extrabold text-white shadow-xl ring-1 ring-white/10 transition-colors hover:bg-red-600"
        >
          {mobileView === 'list' ? (
            <>
              <MapIcon className="h-4 w-4 text-red-400" />
              <span>{t.map.mapToggle}</span>
            </>
          ) : (
            <>
              <List className="h-4 w-4 text-red-400" />
              <span>{t.map.listToggle}</span>
            </>
          )}
        </button>
      </div>

      <BookingModal
        gym={bookingGym}
        open={Boolean(bookingGym)}
        onClose={() => setBookingGym(null)}
      />
    </div>
  );
}

export default function MapPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center text-sm font-semibold text-neutral-500">
          Loading map discovery...
        </div>
      }
    >
      <MapDiscoveryContent />
    </Suspense>
  );
}
