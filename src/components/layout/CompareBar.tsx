'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Scale, X } from 'lucide-react';
import { useCompare } from '@/contexts/CompareContext';
import { useLanguage } from '@/contexts/LanguageContext';

export function CompareBar() {
  const pathname = usePathname();
  const { gyms, remove, clear, maxItems } = useCompare();
  const { t, pickLocalized } = useLanguage();

  if (gyms.length === 0 || pathname === '/compare') {
    return null;
  }

  return (
    <div
      data-compare-bar
      className="no-print fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2"
    >
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-neutral-800 bg-neutral-950/95 p-2.5 text-white shadow-2xl backdrop-blur sm:gap-3 sm:p-3.5">
        {/* Mobile compact single-row avatars */}
        <div className="flex min-w-0 items-center gap-2 sm:hidden">
          <div className="inline-flex shrink-0 items-center gap-1 rounded-full bg-red-600/20 px-2 py-1 text-[11px] font-bold text-red-400">
            <Scale className="h-3.5 w-3.5" />
            <span>
              {gyms.length}/{maxItems}
            </span>
          </div>
          <div className="flex -space-x-2">
            {gyms.map((gym) => (
              <img
                key={gym.id}
                src={gym.thumbnailUrl}
                alt={pickLocalized(gym.name)}
                className="h-7 w-7 rounded-full border-2 border-neutral-950 object-cover"
              />
            ))}
          </div>
        </div>

        {/* Desktop full chips */}
        <div className="hidden min-w-0 flex-wrap items-center gap-2 sm:flex">
          <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-red-600/20 px-2.5 py-1 text-xs font-bold text-red-400">
            <Scale className="h-3.5 w-3.5" />
            <span>
              {gyms.length}/{maxItems}
            </span>
          </div>

          {gyms.map((gym) => (
            <div
              key={gym.id}
              className="flex items-center gap-2 rounded-full border border-neutral-700 bg-neutral-900 py-1 pl-1 pr-2"
            >
              <img
                src={gym.thumbnailUrl}
                alt={pickLocalized(gym.name)}
                className="h-6 w-6 rounded-full object-cover"
              />
              <span className="max-w-28 truncate text-xs font-medium">
                {pickLocalized(gym.name)}
              </span>
              <button
                type="button"
                onClick={() => remove(gym.id)}
                className="text-neutral-400 hover:text-white"
                aria-label={`Remove ${pickLocalized(gym.name)}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={clear}
            className="rounded-full px-2.5 py-1.5 text-xs font-semibold text-neutral-400 hover:text-white sm:px-3"
          >
            {t.compare.clear}
          </button>
          <Link
            href="/compare"
            className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-red-700 sm:px-4"
          >
            {t.compare.compareNow}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
