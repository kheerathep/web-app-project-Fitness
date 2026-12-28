'use client';

import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { BookingStatus, GymStatus } from '@/types/domain';

type AnyStatus = GymStatus | BookingStatus;

const STATUS_STYLES: Record<AnyStatus, string> = {
  PENDING: 'border-amber-200 bg-amber-50 text-amber-800',
  APPROVED: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  REJECTED: 'border-red-200 bg-red-50 text-red-700',
  CONFIRMED: 'border-blue-200 bg-blue-50 text-blue-800',
  CHECKED_IN: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  CANCELLED: 'border-neutral-200 bg-neutral-100 text-neutral-600',
};

const DOT_STYLES: Record<AnyStatus, string> = {
  PENDING: 'bg-amber-500',
  APPROVED: 'bg-emerald-500',
  REJECTED: 'bg-red-600',
  CONFIRMED: 'bg-blue-600',
  CHECKED_IN: 'bg-emerald-600',
  CANCELLED: 'bg-neutral-400',
};

export function StatusBadge({ status }: { status: AnyStatus }) {
  const { t } = useLanguage();
  const label = t.status[status] || status;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${STATUS_STYLES[status] ?? STATUS_STYLES.PENDING}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOT_STYLES[status] ?? DOT_STYLES.PENDING}`} />
      {label}
    </span>
  );
}
