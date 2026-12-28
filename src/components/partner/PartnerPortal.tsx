'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  Loader2,
  MapPin,
  Plus,
  QrCode,
  Search,
  ShieldAlert,
  Star,
  Ticket,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLanguage } from '@/contexts/LanguageContext';
import type {
  BookingStatus,
  GymDTO,
  PartnerAnalyticsDTO,
  TrialBookingDTO,
} from '@/types/domain';
import { StatusBadge } from '@/components/auth/StatusBadge';
import { GymFormModal } from './GymFormModal';

type PartnerTab = 'gyms' | 'leads';

const STATUS_BAR_COLORS: Record<string, string> = {
  PENDING: '#f59e0b',
  CONFIRMED: '#2563eb',
  CHECKED_IN: '#059669',
  CANCELLED: '#9ca3af',
};

export function PartnerPortal() {
  const { data: session, status } = useSession();
  const { t, pickLocalized } = useLanguage();

  const [tab, setTab] = useState<PartnerTab>('gyms');
  const [gyms, setGyms] = useState<GymDTO[]>([]);
  const [bookings, setBookings] = useState<TrialBookingDTO[]>([]);
  const [analytics, setAnalytics] = useState<PartnerAnalyticsDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingGym, setEditingGym] = useState<GymDTO | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [leadSearch, setLeadSearch] = useState('');
  const [leadStatus, setLeadStatus] = useState<'ALL' | BookingStatus>('ALL');
  const [quickCode, setQuickCode] = useState('');
  const [quickLoading, setQuickLoading] = useState(false);

  const role = session?.user?.role;
  const isAuthorized = role === 'GYM_OWNER' || role === 'ADMIN';

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [gRes, bRes, aRes] = await Promise.all([
        fetch('/api/gyms?scope=mine'),
        fetch('/api/bookings?view=partner'),
        fetch('/api/partner/analytics'),
      ]);

      const [gJson, bJson, aJson] = await Promise.all([
        gRes.json(),
        bRes.json(),
        aRes.json(),
      ]);

      if (gRes.ok && gJson.success) {
        setGyms(Array.isArray(gJson.data) ? gJson.data : []);
      }
      if (bRes.ok && bJson.success) {
        setBookings(Array.isArray(bJson.data) ? bJson.data : []);
      }
      if (aRes.ok && aJson.success) {
        setAnalytics(aJson.data as PartnerAnalyticsDTO);
      }
    } catch {
      setFeedback({ type: 'err', msg: t.common.error });
    } finally {
      setLoading(false);
    }
  }, [t.common.error]);

  useEffect(() => {
    if (status === 'authenticated' && isAuthorized) {
      void loadAll();
    } else if (status !== 'loading') {
      setLoading(false);
    }
  }, [status, isAuthorized, loadAll]);

  const filteredBookings = useMemo(() => {
    const q = leadSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      if (leadStatus !== 'ALL' && b.status !== leadStatus) return false;
      if (!q) return true;
      return (
        b.bookingCode.toLowerCase().includes(q) ||
        b.guestName.toLowerCase().includes(q) ||
        b.guestEmail.toLowerCase().includes(q) ||
        b.guestPhone.toLowerCase().includes(q) ||
        (b.gymName?.en || '').toLowerCase().includes(q)
      );
    });
  }, [bookings, leadSearch, leadStatus]);

  async function handleDeleteGym(gym: GymDTO) {
    const ok = window.confirm(
      `Delete "${pickLocalized(gym.name)}"? This will also remove its reviews, favorites, and bookings.`
    );
    if (!ok) return;

    setBusyId(gym.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/gyms/${gym.id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: 'err', msg: json.error || 'Failed to delete gym.' });
        return;
      }
      setGyms((prev) => prev.filter((g) => g.id !== gym.id));
      setFeedback({ type: 'ok', msg: 'Gym listing deleted.' });
      void loadAll();
    } catch {
      setFeedback({ type: 'err', msg: t.common.error });
    } finally {
      setBusyId(null);
    }
  }

  async function handleBookingStatus(bookingId: string, nextStatus: BookingStatus) {
    setBusyId(bookingId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/bookings/${bookingId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: 'err', msg: json.error || 'Could not update booking status.' });
        return;
      }
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: nextStatus,
                checkedInAt:
                  json.data?.checkedInAt ??
                  (nextStatus === 'CHECKED_IN' ? new Date().toISOString() : b.checkedInAt),
              }
            : b
        )
      );
      setFeedback({
        type: 'ok',
        msg: `Booking updated to ${nextStatus.replace('_', ' ')}.`,
      });
      void loadAll();
    } catch {
      setFeedback({ type: 'err', msg: t.common.error });
    } finally {
      setBusyId(null);
    }
  }

  async function handleQuickCheckIn(e: React.FormEvent) {
    e.preventDefault();
    const normalized = quickCode.trim().toUpperCase();
    if (!normalized) return;

    const match = bookings.find((b) => b.bookingCode.toUpperCase() === normalized);
    if (!match) {
      setFeedback({
        type: 'err',
        msg: `No booking with code ${normalized} found in your partner pipeline.`,
      });
      return;
    }
    if (match.status === 'CHECKED_IN') {
      setFeedback({ type: 'ok', msg: `${normalized} is already checked in.` });
      return;
    }
    if (match.status === 'CANCELLED') {
      setFeedback({ type: 'err', msg: `${normalized} was cancelled and cannot be checked in.` });
      return;
    }

    setQuickLoading(true);
    try {
      // Transition PENDING -> CONFIRMED -> CHECKED_IN if needed
      if (match.status === 'PENDING') {
        const cRes = await fetch(`/api/bookings/${match.id}/status`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'CONFIRMED' }),
        });
        if (!cRes.ok) {
          setFeedback({ type: 'err', msg: `Failed to confirm ${normalized} before check-in.` });
          return;
        }
      }
      await handleBookingStatus(match.id, 'CHECKED_IN');
      setQuickCode('');
    } finally {
      setQuickLoading(false);
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-3xl bg-neutral-900/10" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-neutral-200 bg-white" />
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-3xl border border-neutral-200 bg-white" />
      </div>
    );
  }

  if (status !== 'authenticated' || !isAuthorized) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-red-200 bg-white p-10 text-center shadow-sm">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <ShieldAlert className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold text-neutral-950">Partner Access Required</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Sign in with a Gym Partner (`GYM_OWNER`) or Admin account to manage listings and check-in leads.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/login?callbackUrl=/partner"
            className="rounded-full bg-neutral-950 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-600"
          >
            {t.nav.login}
          </Link>
          <Link
            href="/register?role=GYM_OWNER"
            className="rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-bold text-neutral-900 hover:border-neutral-950"
          >
            Become a Partner
          </Link>
        </div>
      </div>
    );
  }

  const statusChartData = analytics?.bookingsByStatus?.length
    ? analytics.bookingsByStatus
    : [
        { status: 'PENDING', count: bookings.filter((b) => b.status === 'PENDING').length },
        { status: 'CONFIRMED', count: bookings.filter((b) => b.status === 'CONFIRMED').length },
        { status: 'CHECKED_IN', count: bookings.filter((b) => b.status === 'CHECKED_IN').length },
        { status: 'CANCELLED', count: bookings.filter((b) => b.status === 'CANCELLED').length },
      ];

  const kpis = [
    {
      label: t.partner.totalGyms,
      value: analytics?.totals?.myGyms ?? gyms.length,
      sub: `${analytics?.totals?.approvedGyms ?? gyms.filter((g) => g.status === 'APPROVED').length} approved`,
      icon: Building2,
    },
    {
      label: t.partner.totalBookings,
      value: analytics?.totals?.bookings ?? bookings.length,
      sub: `${analytics?.totals?.pendingBookings ?? bookings.filter((b) => b.status === 'PENDING').length} pending`,
      icon: Ticket,
    },
    {
      label: t.partner.checkedIn,
      value: analytics?.totals?.checkedInBookings ?? bookings.filter((b) => b.status === 'CHECKED_IN').length,
      sub: 'verified visits',
      icon: CheckCircle2,
    },
    {
      label: t.partner.avgRating,
      value: Number(analytics?.totals?.avgRating ?? 0).toFixed(1),
      sub: `${analytics?.totals?.reviews ?? 0} reviews`,
      icon: Star,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col justify-between gap-5 rounded-3xl border border-neutral-900 bg-neutral-950 p-7 text-white sm:flex-row sm:items-center sm:p-9">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600/20 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-red-400">
            <Building2 className="h-3.5 w-3.5" />
            Gym Partner Studio
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {t.partner.title}
          </h1>
          <p className="mt-1.5 max-w-xl text-sm text-neutral-400">{t.partner.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingGym(null);
            setModalOpen(true);
          }}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-red-600 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-red-700"
        >
          <Plus className="h-4 w-4" />
          {t.partner.addGym}
        </button>
      </section>

      {/* Feedback */}
      {feedback && (
        <div
          className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-medium ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          <span>{feedback.msg}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-bold underline"
          >
            {t.common.close}
          </button>
        </div>
      )}

      {/* KPIs + Mini Status Chart */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                    {kpi.label}
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-neutral-100 text-neutral-900">
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-3 text-3xl font-extrabold tracking-tight text-neutral-950">
                  {kpi.value}
                </p>
                <p className="mt-1 text-xs font-medium text-neutral-500">{kpi.sub}</p>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-5 lg:col-span-5">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-neutral-500">
            Bookings by Status
          </p>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChartData} margin={{ top: 4, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="status" tick={{ fontSize: 10, fill: '#525252' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#525252' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #e5e7eb',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} isAnimationActive={false}>
                  {statusChartData.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={STATUS_BAR_COLORS[entry.status] || '#0a0a0a'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-neutral-200 pb-4">
        <button
          type="button"
          onClick={() => setTab('gyms')}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${
            tab === 'gyms'
              ? 'bg-neutral-950 text-white'
              : 'border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
          }`}
        >
          <Building2 className="h-4 w-4" />
          {t.partner.myGymsTab}
          <span className="rounded-full bg-neutral-200 px-1.5 py-0.5 text-[10px] text-neutral-900">
            {gyms.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setTab('leads')}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${
            tab === 'leads'
              ? 'bg-neutral-950 text-white'
              : 'border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
          }`}
        >
          <Ticket className="h-4 w-4" />
          Leads & Check-In Pipeline
          <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] text-white">
            {(() => {
              const activeCount = bookings.filter(
                (b) => b.status === 'PENDING' || b.status === 'CONFIRMED'
              ).length;
              return activeCount > 0 ? `${activeCount} active` : bookings.length;
            })()}
          </span>
        </button>
      </div>

      {/* My Gyms Tab */}
      {tab === 'gyms' && (
        <section>
          {gyms.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
              <Building2 className="mx-auto h-10 w-10 text-neutral-300" />
              <h2 className="mt-4 text-lg font-bold text-neutral-900">No gyms listed yet</h2>
              <p className="mt-1 text-sm text-neutral-500">
                Add your first Nakhon Pathom gym to start receiving trial pass bookings.
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingGym(null);
                  setModalOpen(true);
                }}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700"
              >
                <Plus className="h-4 w-4" />
                {t.partner.addGym}
              </button>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {gyms.map((gym) => (
                <article
                  key={gym.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white"
                >
                  <div className="relative h-44 bg-neutral-100">
                    <img
                      src={gym.thumbnailUrl || '/images/gyms/gym-1-thumb.jpg'}
                      alt={pickLocalized(gym.name)}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute left-3 top-3">
                      <StatusBadge status={gym.status} />
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-neutral-500">
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <MapPin className="h-3.5 w-3.5 text-red-600" />
                        {gym.district}
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-neutral-900">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {Number(gym.ratingAvg || 0).toFixed(1)} ({gym.reviewsCount || 0})
                      </span>
                    </div>

                    <h3 className="mt-2 text-base font-extrabold text-neutral-950">
                      {pickLocalized(gym.name)}
                    </h3>
                    <p className="mt-1 text-sm font-bold text-red-600">
                      {pickLocalized(gym.priceLabel) ||
                        `฿${gym.startingPrice.toLocaleString()}/${gym.priceUnit}`}
                    </p>

                    {gym.status === 'REJECTED' && gym.rejectionReason && (
                      <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <div>
                          <p className="font-bold">Rejection Reason:</p>
                          <p>{gym.rejectionReason}</p>
                        </div>
                      </div>
                    )}

                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingGym(gym);
                          setModalOpen(true);
                        }}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-neutral-950 px-3 py-2 text-xs font-bold text-white hover:bg-red-600"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <Link
                        href={`/gyms/${gym.slug}`}
                        className="inline-flex items-center justify-center gap-1 rounded-full border border-neutral-300 px-3 py-2 text-xs font-bold text-neutral-800 hover:border-neutral-950"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        View
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDeleteGym(gym)}
                        disabled={busyId === gym.id}
                        aria-label="Delete gym"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 text-neutral-500 hover:border-red-300 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        {busyId === gym.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Leads & Check-In Pipeline Tab */}
      {tab === 'leads' && (
        <section className="space-y-5">
          {/* Quick QR Check-In Bar */}
          <form
            onSubmit={handleQuickCheckIn}
            className="flex flex-col gap-3 rounded-2xl border border-neutral-900 bg-neutral-950 p-5 text-white sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-3 sm:min-w-60">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-600">
                <QrCode className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-extrabold">{t.partner.scannerTitle}</p>
                <p className="text-[11px] text-neutral-400">Enter booking code (NF-XXXXXX)</p>
              </div>
            </div>
            <input
              type="text"
              value={quickCode}
              onChange={(e) => setQuickCode(e.target.value.toUpperCase())}
              placeholder="NF-100101"
              className="flex-1 rounded-xl border border-neutral-700 bg-neutral-900 px-4 py-2.5 font-mono text-sm uppercase text-white placeholder:text-neutral-500 focus:border-red-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={quickLoading}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {quickLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              {t.partner.verifyAndCheckIn}
            </button>
          </form>

          {/* Search & Status Filters */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="search"
                value={leadSearch}
                onChange={(e) => setLeadSearch(e.target.value)}
                placeholder="Search code, visitor name, email, or phone..."
                className="w-full rounded-full border border-neutral-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(['ALL', 'PENDING', 'CONFIRMED', 'CHECKED_IN', 'CANCELLED'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setLeadStatus(st)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      leadStatus === st
                        ? 'bg-neutral-950 text-white'
                        : 'border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
                    }`}
                  >
                    {st === 'ALL' ? t.common.all : t.status[st]}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Pipeline Table */}
          {filteredBookings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-14 text-center text-sm text-neutral-500">
              No trial bookings match the current filters.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                  <tr>
                    <th className="px-4 py-3">Code / Gym</th>
                    <th className="px-4 py-3">Visitor</th>
                    <th className="px-4 py-3">Visit Schedule</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredBookings.map((b) => {
                    const isBusy = busyId === b.id;
                    return (
                      <tr key={b.id} className="hover:bg-neutral-50/70">
                        <td className="px-4 py-3.5 align-top">
                          <Link
                            href={`/bookings/${b.bookingCode}`}
                            className="inline-block rounded bg-neutral-950 px-2 py-0.5 font-mono text-xs font-bold text-white hover:bg-red-600"
                          >
                            {b.bookingCode}
                          </Link>
                          <p className="mt-1 text-xs font-bold text-neutral-900">
                            {pickLocalized(b.gymName) || 'Gym'}
                          </p>
                          <p className="text-[11px] text-neutral-500">{b.planName}</p>
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <p className="text-xs font-bold text-neutral-950">{b.guestName}</p>
                          <p className="text-[11px] text-neutral-500">{b.guestEmail}</p>
                          <p className="text-[11px] text-neutral-500">{b.guestPhone}</p>
                        </td>
                        <td className="px-4 py-3.5 align-top text-xs text-neutral-600">
                          <p className="inline-flex items-center gap-1 font-semibold">
                            <Calendar className="h-3.5 w-3.5 text-neutral-400" />
                            {b.preferredDate}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-neutral-400" />
                            {b.timeSlot}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <StatusBadge status={b.status} />
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <div className="flex flex-wrap justify-end gap-1.5">
                            {b.status === 'PENDING' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleBookingStatus(b.id, 'CONFIRMED')}
                                className="rounded-full bg-blue-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                              >
                                Confirm
                              </button>
                            )}
                            {b.status === 'CONFIRMED' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleBookingStatus(b.id, 'CHECKED_IN')}
                                className="rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                              >
                                Check In
                              </button>
                            )}
                            {(b.status === 'PENDING' || b.status === 'CONFIRMED') && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleBookingStatus(b.id, 'CANCELLED')}
                                className="inline-flex items-center gap-1 rounded-full border border-neutral-300 px-3 py-1 text-[11px] font-bold text-neutral-700 hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                              >
                                <XCircle className="h-3 w-3" />
                                Cancel
                              </button>
                            )}
                            {isBusy && (
                              <Loader2 className="h-4 w-4 animate-spin text-neutral-400" />
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <GymFormModal
        open={modalOpen}
        initialGym={editingGym}
        onClose={() => setModalOpen(false)}
        onSaved={(_, isNew) => {
          setFeedback({
            type: 'ok',
            msg: isNew
              ? 'Gym submitted! It will appear publicly once approved by an admin.'
              : 'Gym listing updated successfully.',
          });
          void loadAll();
        }}
      />
    </div>
  );
}
