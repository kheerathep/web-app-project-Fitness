'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, QrCode, Search, Ticket } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function TrackBookingPage() {
  const router = useRouter();
  const { t } = useLanguage();

  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      setError(t.booking.enterCodePlaceholder);
      return;
    }
    if (!/^NF-[A-Z0-9]{6}$/.test(normalized)) {
      setError('Booking code format should be NF-XXXXXX (e.g. NF-100101).');
      return;
    }
    setError(null);
    router.push(`/bookings/${encodeURIComponent(normalized)}`);
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-xl">
        <div className="bg-neutral-950 px-6 py-10 text-center text-white sm:px-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-600 text-white shadow-lg">
            <QrCode className="h-7 w-7" />
          </span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight">
            {t.booking.trackTitle}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-neutral-300">
            {t.booking.trackSubtitle}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6 sm:p-10">
          <div>
            <label
              htmlFor="booking-code-input"
              className="mb-2 block text-xs font-bold uppercase tracking-wider text-neutral-500"
            >
              {t.booking.bookingCode}
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
              <input
                id="booking-code-input"
                type="text"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase());
                  if (error) setError(null);
                }}
                placeholder={t.booking.enterCodePlaceholder}
                autoComplete="off"
                className="h-14 w-full rounded-2xl border-2 border-neutral-200 bg-neutral-50 pl-12 pr-4 font-mono text-lg font-extrabold uppercase tracking-widest text-neutral-950 placeholder:font-sans placeholder:text-sm placeholder:font-medium placeholder:normal-case placeholder:tracking-normal placeholder:text-neutral-400 focus:border-neutral-950 focus:bg-white focus:outline-none"
              />
            </div>
            {error && (
              <p className="mt-2 text-xs font-semibold text-red-600">{error}</p>
            )}
          </div>

          <button
            type="submit"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-red-600 text-sm font-extrabold text-white transition-colors hover:bg-red-700"
          >
            <span>{t.booking.lookupButton}</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <div className="flex flex-col items-center justify-between gap-2 border-t border-neutral-100 pt-5 text-xs text-neutral-500 sm:flex-row">
            <span className="inline-flex items-center gap-1.5">
              <Ticket className="h-3.5 w-3.5 text-red-600" />
              Don&apos;t have a trial pass yet?
            </span>
            <Link
              href="/map"
              className="font-bold text-neutral-950 underline decoration-red-500 underline-offset-4 hover:text-red-600"
            >
              {t.hero.ctaMap}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
