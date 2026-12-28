'use client';

import React, { use, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Navigation,
  XCircle,
} from 'lucide-react';
import type { BookingStatus, GymDTO, TrialBookingDTO } from '@/types/domain';
import { useLanguage } from '@/contexts/LanguageContext';
import { QrTicketCard } from '@/components/gym/QrTicketCard';
import { getDirectionsUrl } from '@/components/gym/gym-helpers';

interface TrackResponseData {
  booking: TrialBookingDTO;
  qrDataUrl: string;
  gym?: Partial<GymDTO>;
}

const STEP_ORDER: BookingStatus[] = ['PENDING', 'CONFIRMED', 'CHECKED_IN'];

export default function BookingPassPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = use(params);
  const normalizedCode = decodeURIComponent(code).trim().toUpperCase();
  const { t, pickLocalized } = useLanguage();

  const [data, setData] = useState<TrackResponseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/bookings/track?code=${encodeURIComponent(normalizedCode)}`,
          { cache: 'no-store' }
        );
        const json = await res.json();
        if (!res.ok || !json?.success || !json.data?.booking) {
          if (active) setError(res.status === 404 ? t.booking.notFound : json?.error || t.booking.notFound);
          return;
        }
        if (active) setData(json.data);
      } catch {
        if (active) setError(t.common.error);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [normalizedCode, t.booking.notFound, t.common.error]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 animate-pulse">
        <div className="h-6 w-36 rounded bg-neutral-200" />
        <div className="mt-6 h-24 rounded-2xl bg-neutral-200" />
        <div className="mt-6 h-96 rounded-2xl bg-neutral-200" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertTriangle className="h-7 w-7" />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold text-neutral-950">
          {t.booking.notFound}
        </h1>
        <p className="mt-2 font-mono text-sm font-bold text-neutral-500">{normalizedCode}</p>
        {error && error !== t.booking.notFound && (
          <p className="mt-2 text-xs text-neutral-500">{error}</p>
        )}
        <Link
          href="/bookings/track"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-neutral-950 px-6 py-2.5 text-sm font-bold text-white hover:bg-red-600"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.common.back}
        </Link>
      </div>
    );
  }

  const { booking, qrDataUrl, gym } = data;
  const activeStepIndex = STEP_ORDER.indexOf(booking.status);
  const gymName = gym?.name ?? booking.gymName;
  const gymAddress = gym?.address ?? booking.gymAddress;
  const gymLat = gym?.lat;
  const gymLng = gym?.lng;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/bookings/track"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-600 hover:text-neutral-950"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.booking.trackTitle}
        </Link>
        {gym?.slug && (
          <Link
            href={`/gyms/${gym.slug}`}
            className="text-xs font-bold text-red-600 hover:underline"
          >
            {t.discovery.viewDetails} →
          </Link>
        )}
      </div>

      {/* Status Progress Stepper */}
      <div className="no-print mb-6 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
        {booking.status === 'CANCELLED' ? (
          <div className="flex items-center gap-3 text-neutral-700">
            <XCircle className="h-7 w-7 shrink-0 text-red-600" />
            <div>
              <p className="text-sm font-extrabold text-neutral-950">
                {t.status.CANCELLED}
              </p>
              <p className="text-xs text-neutral-500">
                This trial booking has been cancelled and can no longer be checked in.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {STEP_ORDER.map((step, idx) => {
              const completed = idx < activeStepIndex;
              const current = idx === activeStepIndex;
              return (
                <div key={step} className="relative flex flex-col items-center text-center">
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className={`absolute -left-1/2 top-4 h-0.5 w-full ${
                        idx <= activeStepIndex ? 'bg-red-600' : 'bg-neutral-200'
                      }`}
                    />
                  )}
                  <span
                    className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors ${
                      completed || current
                        ? 'border-red-600 bg-red-600 text-white'
                        : 'border-neutral-200 bg-white text-neutral-400'
                    }`}
                  >
                    {completed || (current && step === 'CHECKED_IN') ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : current ? (
                      <Clock className="h-4 w-4" />
                    ) : (
                      idx + 1
                    )}
                  </span>
                  <span
                    className={`mt-2 text-xs font-bold ${
                      completed || current ? 'text-neutral-950' : 'text-neutral-400'
                    }`}
                  >
                    {t.status[step]}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Printable QR Ticket */}
      <QrTicketCard
        booking={booking}
        qrDataUrl={qrDataUrl}
        gymName={gymName}
        gymAddress={gymAddress}
        gymLat={gymLat}
        gymLng={gymLng}
        showTrackLink={false}
      />

      {/* Helpful Directions Footer */}
      {gymAddress && typeof gymLat === 'number' && typeof gymLng === 'number' && (
        <div className="no-print mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              {t.gymDetail.location}
            </p>
            <p className="mt-1 text-sm font-bold text-neutral-950">
              {pickLocalized(gymName)}
            </p>
            <p className="text-xs text-neutral-600">{pickLocalized(gymAddress)}</p>
          </div>
          <a
            href={getDirectionsUrl(gymLat, gymLng, pickLocalized(gymName))}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-neutral-950 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-red-600"
          >
            <Navigation className="h-3.5 w-3.5" />
            {t.gymDetail.getDirections}
          </a>
        </div>
      )}
    </div>
  );
}
