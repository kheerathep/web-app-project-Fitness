'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Calendar, CheckCircle2, Clock, Loader2, X } from 'lucide-react';
import type { GymDTO, TrialBookingDTO } from '@/types/domain';
import { useLanguage } from '@/contexts/LanguageContext';
import { QrTicketCard } from './QrTicketCard';
import { TIME_SLOTS } from './gym-helpers';

interface BookingModalProps {
  gym: GymDTO | null;
  open: boolean;
  initialPlanName?: string;
  onClose: () => void;
}

function getTomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

export function BookingModal({
  gym,
  open,
  initialPlanName,
  onClose,
}: BookingModalProps) {
  const { data: session } = useSession();
  const { t, pickLocalized } = useLanguage();

  const planOptions = useMemo(() => {
    if (!gym) return [];
    const list = gym.plans.map((p) => pickLocalized(p.name)).filter(Boolean);
    if (!list.includes('Free Trial Pass')) {
      return ['Free Trial Pass', ...list];
    }
    return list;
  }, [gym, pickLocalized]);

  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [planName, setPlanName] = useState('Free Trial Pass');
  const [preferredDate, setPreferredDate] = useState(getTomorrowIso);
  const [timeSlot, setTimeSlot] = useState<string>(TIME_SLOTS[0]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    booking: TrialBookingDTO;
    qrDataUrl: string;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setResult(null);
    if (session?.user) {
      setGuestName((prev) => prev || session.user?.name || '');
      setGuestEmail((prev) => prev || session.user?.email || '');
    }
    if (initialPlanName) {
      setPlanName(initialPlanName);
    } else if (planOptions.length > 0) {
      setPlanName(planOptions[0]);
    }
  }, [open, initialPlanName, planOptions, session?.user]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open || !gym) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!gym) return;

    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gymId: gym.id,
          guestName: guestName.trim(),
          guestEmail: guestEmail.trim(),
          guestPhone: guestPhone.trim(),
          planName: planName.trim() || 'Free Trial Pass',
          preferredDate,
          timeSlot,
          notes: notes.trim(),
        }),
      });

      const json = await res.json();
      if (!res.ok || !json?.success) {
        const firstDetail = json?.details?.[0]?.message;
        setError(firstDetail || json?.error || t.common.error);
        return;
      }

      setResult({
        booking: json.data.booking,
        qrDataUrl: json.data.qrDataUrl,
      });
    } catch {
      setError(t.common.error);
    } finally {
      setSubmitting(false);
    }
  }

  const todayIso = new Date().toISOString().split('T')[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.common.close}
          className="no-print absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 transition-colors hover:bg-neutral-100"
        >
          <X className="h-4 w-4" />
        </button>

        {result ? (
          <div className="p-5 sm:p-6">
            <div className="no-print mb-4 flex items-center gap-3 pr-10">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-5 w-5" />
              </span>
              <div>
                <h2
                  id="booking-modal-title"
                  className="text-xl font-extrabold tracking-tight text-neutral-950"
                >
                  {t.booking.successTitle}
                </h2>
                <p className="text-xs text-neutral-600">{t.booking.successBody}</p>
              </div>
            </div>

            <QrTicketCard
              booking={result.booking}
              qrDataUrl={result.qrDataUrl}
              gymName={gym.name}
              gymAddress={gym.address}
              gymLat={gym.lat}
              gymLng={gym.lng}
              showTrackLink
            />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 sm:p-6">
            <div className="pr-10">
              <p className="text-[11px] font-bold uppercase tracking-widest text-red-600">
                {pickLocalized(gym.name)}
              </p>
              <h2
                id="booking-modal-title"
                className="mt-0.5 text-xl font-extrabold tracking-tight text-neutral-950 sm:text-2xl"
              >
                {t.booking.modalTitle}
              </h2>
              <p className="mt-0.5 text-xs text-neutral-600 sm:text-sm">{t.booking.modalSubtitle}</p>
            </div>

            {error && (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 sm:text-sm">
                {error}
              </div>
            )}

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-neutral-600">
                  {t.booking.fullName} *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Somchai Jaidee"
                  className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm font-medium text-neutral-950 focus:border-neutral-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-950/10"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-neutral-600">
                  {t.booking.email} *
                </label>
                <input
                  type="email"
                  required
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm font-medium text-neutral-950 focus:border-neutral-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-950/10"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-neutral-600">
                  {t.booking.phone} *
                </label>
                <input
                  type="tel"
                  required
                  minLength={7}
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="081-234-5678"
                  className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm font-medium text-neutral-950 focus:border-neutral-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-950/10"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-neutral-600">
                  {t.booking.selectPlan} *
                </label>
                <select
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm font-semibold text-neutral-950 focus:border-neutral-950 focus:bg-white focus:outline-none"
                >
                  {planOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                  {!planOptions.includes(planName) && (
                    <option value={planName}>{planName}</option>
                  )}
                </select>
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-600">
                  <Calendar className="h-3.5 w-3.5" />
                  {t.booking.preferredDate} *
                </label>
                <input
                  type="date"
                  required
                  min={todayIso}
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm font-semibold text-neutral-950 focus:border-neutral-950 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-600">
                  <Clock className="h-3.5 w-3.5" />
                  {t.booking.timeSlot} *
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setTimeSlot(slot)}
                      className={`h-10 rounded-xl border text-[11px] font-bold transition-colors tabular-nums ${
                        timeSlot === slot
                          ? 'border-neutral-950 bg-neutral-950 text-white'
                          : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-400'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-neutral-600">
                  {t.booking.notes}
                </label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.booking.notesPlaceholder}
                  className="w-full resize-none rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-950 focus:border-neutral-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-950/10"
                />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-neutral-200 px-5 py-2.5 text-sm font-bold text-neutral-700 transition-colors hover:bg-neutral-50"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitting ? t.booking.submitting : t.booking.submit}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
