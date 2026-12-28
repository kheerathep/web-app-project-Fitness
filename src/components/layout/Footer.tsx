'use client';

import React from 'react';
import Link from 'next/link';
import { Dumbbell } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export function Footer() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-neutral-200 bg-neutral-950 text-neutral-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-600 text-white">
                <Dumbbell className="h-5 w-5" />
              </span>
              <span className="text-xl font-extrabold tracking-tight text-white">
                NAKHON<span className="text-red-500">FIT</span>
              </span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-400">
              {t.brand.subtitle}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white">
              {t.nav.explore}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/explore" className="hover:text-white transition-colors">
                  {t.nav.explore}
                </Link>
              </li>
              <li>
                <Link href="/map" className="hover:text-white transition-colors">
                  {t.nav.map}
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-white transition-colors">
                  {t.nav.compare}
                </Link>
              </li>
              <li>
                <Link href="/bookings/track" className="hover:text-white transition-colors">
                  {t.nav.trackBooking}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/partner" className="hover:text-white transition-colors">
                  {t.nav.partnerPortal}
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white transition-colors">
                  {t.nav.adminDashboard}
                </Link>
              </li>
              <li>
                <Link href="/api-docs" className="hover:text-white transition-colors">
                  {t.nav.apiDocs}
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  {t.nav.login}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-neutral-800 pt-6 text-xs text-neutral-500 sm:flex-row sm:items-center">
          <p>
            © {year} {t.common.copyright}
          </p>
          <p className="font-mono text-[11px]">v2.0 · Next.js 15 · MongoDB</p>
        </div>
      </div>
    </footer>
  );
}
