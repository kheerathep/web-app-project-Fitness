'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  MapPin,
  Printer,
  User,
} from 'lucide-react';
import type { LocalizedString, TrialBookingDTO } from '@/types/domain';
import { useLanguage } from '@/contexts/LanguageContext';
import { getBookingStatusBadgeClass, getDirectionsUrl } from './gym-helpers';

interface QrTicketCardProps {
  booking: TrialBookingDTO;
  qrDataUrl: string;
  gymName?: LocalizedString;
  gymAddress?: LocalizedString;
  gymLat?: number;
  gymLng?: number;
  showTrackLink?: boolean;
  onClose?: () => void;
}

export function QrTicketCard({
  booking,
  qrDataUrl,
  gymName,
  gymAddress,
  gymLat,
  gymLng,
  showTrackLink = true,
}: QrTicketCardProps) {
  const { lang, t, pickLocalized } = useLanguage();
  const [copied, setCopied] = useState(false);
  const dateLocale = lang === 'th' ? 'th-TH' : lang === 'cn' ? 'zh-CN' : 'en-US';

  const displayGymName = pickLocalized(gymName ?? booking.gymName) || 'NakhonFit Partner Gym';
  const displayAddress = pickLocalized(gymAddress ?? booking.gymAddress);

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(booking.bookingCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  }

  function handleDownloadQr() {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `nakhonfit-pass-${booking.bookingCode}.png`;
    link.click();
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div className="print-ticket overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-lg">
      {/* Top ticket header */}
      <div className="bg-neutral-950 px-5 py-4 text-white">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-red-400">
              NAKHONFIT · TRIAL PASS
            </p>
            <h3 className="mt-1 text-xl font-extrabold tracking-tight">
              {displayGymName}
            </h3>
            {displayAddress && (
              <p className="mt-1 flex items-center gap-1.5 text-xs text-neutral-300">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-red-400" />
                <span className="line-clamp-1">{displayAddress}</span>
              </p>
            )}
          </div>
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wide ${getBookingStatusBadgeClass(
              booking.status
            )}`}
          >
            {t.status[booking.status]}
          </span>
        </div>
      </div>

      {/* Body with QR & metadata */}
      <div className="grid gap-5 p-5 sm:grid-cols-[auto_1fr] sm:items-center">
        <div className="flex flex-col items-center">
          <div className="rounded-xl border-2 border-neutral-950 bg-white p-2 shadow-sm">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`QR Code for ${booking.bookingCode}`}
                className="h-36 w-36 object-contain"
              />
            ) : (
              <div className="flex h-36 w-36 items-center justify-center bg-neutral-100 text-xs font-semibold text-neutral-500">
                QR unavailable
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={handleCopyCode}
            className="mt-3 inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-3.5 py-1.5 font-mono text-sm font-extrabold tracking-wider text-neutral-950 transition-colors hover:border-neutral-400"
          >
            <span>{booking.bookingCode}</span>
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-neutral-500" />
            )}
          </button>
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
            {t.booking.bookingCode}
          </span>
        </div>

        <div className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-neutral-50 p-3">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                <User className="h-3.5 w-3.5" />
                {t.booking.guestLabel}
              </p>
              <p className="mt-1 text-sm font-bold text-neutral-950">{booking.guestName}</p>
              <p className="text-xs text-neutral-500">{booking.guestEmail}</p>
            </div>
            <div className="rounded-xl bg-neutral-50 p-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                {t.booking.selectPlan}
              </p>
              <p className="mt-1 text-sm font-bold text-neutral-950">{booking.planName}</p>
              <p className="text-xs text-neutral-500">{booking.guestPhone}</p>
            </div>
            <div className="rounded-xl bg-neutral-50 p-3">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                <Calendar className="h-3.5 w-3.5" />
                {t.booking.preferredDate}
              </p>
              <p className="mt-1 text-sm font-bold text-neutral-950 tabular-nums">
                {booking.preferredDate}
              </p>
            </div>
            <div className="rounded-xl bg-neutral-50 p-3">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                <Clock className="h-3.5 w-3.5" />
                {t.booking.timeSlot}
              </p>
              <p className="mt-1 text-sm font-bold text-neutral-950 tabular-nums">
                {booking.timeSlot}
              </p>
            </div>
          </div>

          {booking.checkedInAt && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800">
              {t.booking.checkedInAt}: {new Date(booking.checkedInAt).toLocaleString(dateLocale)}
            </div>
          )}

          {booking.notes && (
            <p className="rounded-xl border border-neutral-100 bg-neutral-50 px-3.5 py-2 text-xs text-neutral-600">
              {booking.notes}
            </p>
          )}
        </div>
      </div>

      {/* Dashed ticket tear line */}
      <div className="no-print border-t border-dashed border-neutral-200 bg-neutral-50 px-6 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-full bg-neutral-950 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-neutral-800"
            >
              <Printer className="h-3.5 w-3.5" />
              {t.booking.printTicket}
            </button>
            <button
              type="button"
              onClick={handleDownloadQr}
              className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-neutral-800 transition-colors hover:border-neutral-500"
            >
              <Download className="h-3.5 w-3.5" />
              {t.booking.downloadQr}
            </button>
            {typeof gymLat === 'number' && typeof gymLng === 'number' && (
              <a
                href={getDirectionsUrl(gymLat, gymLng, displayGymName)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-neutral-800 transition-colors hover:border-neutral-500"
              >
                <MapPin className="h-3.5 w-3.5 text-red-600" />
                {t.map.directions}
              </a>
            )}
          </div>

          {showTrackLink && (
            <Link
              href={`/bookings/${booking.bookingCode}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-red-700"
            >
              <span>{t.booking.trackPass}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
