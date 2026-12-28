'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Calendar,
  Clock,
  Heart,
  Loader2,
  LogOut,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Star,
  Ticket,
  Trash2,
  User,
  XCircle,
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { GymDTO, TrialBookingDTO } from '@/types/domain';
import { StatusBadge } from './StatusBadge';

type AccountTab = 'favorites' | 'bookings' | 'profile';

export function AccountHub() {
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();
  const { lang, t, pickLocalized } = useLanguage();

  const [tab, setTab] = useState<AccountTab>('favorites');
  const [favorites, setFavorites] = useState<GymDTO[]>([]);
  const [bookings, setBookings] = useState<TrialBookingDTO[]>([]);
  const [loadingFavs, setLoadingFavs] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [dismissedForbidden, setDismissedForbidden] = useState(false);

  const isForbiddenRedirect = searchParams.get('error') === 'forbidden' && !dismissedForbidden;

  const forbiddenCopy =
    lang === 'th'
      ? {
          title: 'คุณไม่มีสิทธิ์เข้าถึงหน้านั้น',
          body: 'บัญชีปัจจุบันของคุณไม่มีสิทธิ์เปิดหน้าดังกล่าว หากต้องการใช้งานกรุณาเข้าสู่ระบบด้วยบัญชีที่ได้รับสิทธิ์ หรือกลับไปที่พอร์ทัลของคุณ',
          switchAccount: 'สลับบัญชี',
          goPartner: 'ไป Partner Portal',
        }
      : lang === 'cn'
        ? {
            title: '您无权访问该页面',
            body: '当前账户角色没有权限打开该管理页面。请切换至具有权限的账户，或返回您的管理门户。',
            switchAccount: '切换账户',
            goPartner: '前往合作方门户',
          }
        : {
            title: 'Access restricted for your current role',
            body: 'Your account does not have permission to open that page. Sign in with an authorized account or return to your permitted portal.',
            switchAccount: 'Switch Account',
            goPartner: 'Go to Partner Portal',
          };

  const loadFavorites = useCallback(async () => {
    setLoadingFavs(true);
    try {
      const res = await fetch('/api/favorites');
      const json = await res.json();
      if (res.ok && json.success) {
        setFavorites(Array.isArray(json.data?.gyms) ? json.data.gyms : []);
      }
    } catch {
      // keep existing state
    } finally {
      setLoadingFavs(false);
    }
  }, []);

  const loadBookings = useCallback(async () => {
    setLoadingBookings(true);
    try {
      const res = await fetch('/api/bookings');
      const json = await res.json();
      if (res.ok && json.success) {
        setBookings(Array.isArray(json.data) ? json.data : []);
      }
    } catch {
      // keep existing state
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  useEffect(() => {
    if (status === 'authenticated') {
      void loadFavorites();
      void loadBookings();
    }
  }, [status, loadFavorites, loadBookings]);

  async function handleRemoveFavorite(gymId: string) {
    setBusyId(gymId);
    setFeedback(null);
    try {
      const res = await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gymId }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setFavorites((prev) => prev.filter((g) => g.id !== gymId));
        setFeedback({ type: 'ok', msg: 'Removed from saved gyms.' });
      } else {
        setFeedback({ type: 'err', msg: json.error || t.common.error });
      }
    } catch {
      setFeedback({ type: 'err', msg: t.common.error });
    } finally {
      setBusyId(null);
    }
  }

  async function handleCancelBooking(bookingId: string) {
    setBusyId(bookingId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/bookings/${bookingId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'CANCELLED' }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setBookings((prev) =>
          prev.map((b) => (b.id === bookingId ? { ...b, status: 'CANCELLED' } : b))
        );
        setFeedback({ type: 'ok', msg: 'Trial booking cancelled.' });
      } else {
        setFeedback({ type: 'err', msg: json.error || t.common.error });
      }
    } catch {
      setFeedback({ type: 'err', msg: t.common.error });
    } finally {
      setBusyId(null);
    }
  }

  if (status === 'loading') {
    return (
      <div className="space-y-6">
        <div className="h-36 animate-pulse rounded-3xl border border-neutral-200 bg-white" />
        <div className="h-80 animate-pulse rounded-3xl border border-neutral-200 bg-white" />
      </div>
    );
  }

  if (status !== 'authenticated' || !session?.user) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-neutral-200 bg-white p-10 text-center shadow-sm">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-950 text-white">
          <User className="h-6 w-6" />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold text-neutral-950">
          {t.nav.login}
        </h1>
        <p className="mt-2 text-sm text-neutral-600">{t.auth.loginSubtitle}</p>
        <Link
          href="/login?callbackUrl=/account"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-sm font-bold text-white hover:bg-red-700"
        >
          {t.auth.signIn}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const user = session.user;
  const role = user.role;

  return (
    <div className="space-y-8">
      {/* RBAC Forbidden Redirect Notice */}
      {isForbiddenRedirect && (
        <div
          role="alert"
          className="flex flex-col justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-900 sm:flex-row sm:items-center sm:p-5"
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
              <ShieldAlert className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-extrabold">{forbiddenCopy.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-red-800/90">
                {forbiddenCopy.body}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
            {role === 'GYM_OWNER' && (
              <Link
                href="/partner"
                className="rounded-full bg-neutral-950 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-neutral-800"
              >
                {forbiddenCopy.goPartner}
              </Link>
            )}
            <Link
              href="/login"
              className="rounded-full border border-red-300 bg-white px-3.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
            >
              {forbiddenCopy.switchAccount}
            </Link>
            <button
              type="button"
              onClick={() => setDismissedForbidden(true)}
              className="rounded-full px-2.5 py-1.5 text-xs font-bold text-red-700 underline hover:text-red-900"
            >
              {t.common.close}
            </button>
          </div>
        </div>
      )}

      {/* Header Banner */}
      <section className="overflow-hidden rounded-3xl border border-neutral-900 bg-neutral-950 p-7 text-white sm:p-9">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-red-600 text-2xl font-extrabold uppercase text-white">
              {(user.name || user.email || 'M').charAt(0)}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                  {user.name || t.account.title}
                </h1>
                <span className="rounded-full border border-neutral-700 bg-neutral-900 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-red-400">
                  {role}
                </span>
              </div>
              <p className="mt-1 text-sm text-neutral-400">{user.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {(role === 'GYM_OWNER' || role === 'ADMIN') && (
              <Link
                href="/partner"
                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-neutral-950 transition-colors hover:bg-neutral-200"
              >
                <Building2 className="h-4 w-4" />
                {t.nav.partnerPortal}
              </Link>
            )}
            {role === 'ADMIN' && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-red-700"
              >
                <ShieldCheck className="h-4 w-4" />
                {t.nav.adminDashboard}
              </Link>
            )}
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: '/' })}
              className="inline-flex items-center gap-2 rounded-full border border-neutral-700 px-4 py-2.5 text-xs font-bold text-neutral-200 transition-colors hover:border-white hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              {t.nav.logout}
            </button>
          </div>
        </div>

        {/* Summary counters */}
        <div className="mt-7 grid grid-cols-3 gap-4 border-t border-neutral-800 pt-6 sm:max-w-md">
          <div>
            <p className="text-2xl font-extrabold text-white">{favorites.length}</p>
            <p className="text-xs text-neutral-400">{t.account.favoritesTab}</p>
          </div>
          <div>
            <p className="text-2xl font-extrabold text-white">{bookings.length}</p>
            <p className="text-xs text-neutral-400">{t.account.bookingsTab}</p>
          </div>
          <div>
            <p className="text-2xl font-extrabold text-red-400">
              {bookings.filter((b) => b.status === 'CONFIRMED' || b.status === 'CHECKED_IN').length}
            </p>
            <p className="text-xs text-neutral-400">Active Passes</p>
          </div>
        </div>
      </section>

      {/* Feedback Banner */}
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

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-neutral-200 pb-4">
        <button
          type="button"
          onClick={() => setTab('favorites')}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${
            tab === 'favorites'
              ? 'bg-neutral-950 text-white'
              : 'border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
          }`}
        >
          <Heart className="h-4 w-4" />
          {t.account.favoritesTab}
          <span className="rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] text-white">
            {favorites.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setTab('bookings')}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${
            tab === 'bookings'
              ? 'bg-neutral-950 text-white'
              : 'border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
          }`}
        >
          <Ticket className="h-4 w-4" />
          {t.account.bookingsTab}
          <span className="rounded-full bg-neutral-200 px-1.5 py-0.5 text-[10px] text-neutral-900">
            {bookings.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setTab('profile')}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${
            tab === 'profile'
              ? 'bg-neutral-950 text-white'
              : 'border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
          }`}
        >
          <User className="h-4 w-4" />
          {t.account.profileTab}
        </button>
      </div>

      {/* Saved Favorites Tab */}
      {tab === 'favorites' && (
        <section>
          {loadingFavs ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-72 animate-pulse rounded-2xl border border-neutral-200 bg-white"
                />
              ))}
            </div>
          ) : favorites.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
              <Heart className="mx-auto h-10 w-10 text-neutral-300" />
              <h2 className="mt-4 text-lg font-bold text-neutral-900">
                {t.account.noFavorites}
              </h2>
              <p className="mt-1 text-sm text-neutral-500">
                Save gyms while exploring to compare prices and revisit them anytime.
              </p>
              <Link
                href="/map"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-neutral-950 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-600"
              >
                {t.nav.explore}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {favorites.map((gym) => (
                <article
                  key={gym.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition-all hover:border-neutral-400 hover:shadow-md"
                >
                  <div className="relative h-44 overflow-hidden bg-neutral-100">
                    <img
                      src={gym.thumbnailUrl || '/images/gyms/gym-1-thumb.jpg'}
                      alt={pickLocalized(gym.name)}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveFavorite(gym.id)}
                      disabled={busyId === gym.id}
                      aria-label="Remove favorite"
                      className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-red-600 shadow-sm transition-colors hover:bg-red-600 hover:text-white disabled:opacity-60"
                    >
                      {busyId === gym.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                    {gym.is24Hours && (
                      <span className="absolute left-3 top-3 rounded-full bg-neutral-950/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                        {t.discovery.open24h}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500">
                        <MapPin className="h-3.5 w-3.5 text-red-600" />
                        {gym.district}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-neutral-900">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {Number(gym.ratingAvg || 0).toFixed(1)}
                      </span>
                    </div>
                    <h3 className="mt-2 line-clamp-1 text-base font-extrabold text-neutral-950">
                      {pickLocalized(gym.name)}
                    </h3>
                    <p className="mt-1 text-sm font-bold text-red-600">
                      {pickLocalized(gym.priceLabel) ||
                        `฿${gym.startingPrice.toLocaleString()}/${gym.priceUnit}`}
                    </p>
                    <div className="mt-auto pt-4">
                      <Link
                        href={`/gyms/${gym.slug}`}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-neutral-950 px-4 py-2 text-xs font-bold text-neutral-950 transition-colors hover:bg-neutral-950 hover:text-white"
                      >
                        {t.discovery.viewDetails}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* My Trial Bookings Tab */}
      {tab === 'bookings' && (
        <section>
          {loadingBookings ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-2xl border border-neutral-200 bg-white"
                />
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
              <Ticket className="mx-auto h-10 w-10 text-neutral-300" />
              <h2 className="mt-4 text-lg font-bold text-neutral-900">
                {t.account.noBookings}
              </h2>
              <p className="mt-1 text-sm text-neutral-500">
                Reserve a free or trial session at any Nakhon Pathom gym and receive an instant QR pass.
              </p>
              <Link
                href="/map"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700"
              >
                {t.discovery.bookTrial}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => {
                const canCancel =
                  booking.status === 'PENDING' || booking.status === 'CONFIRMED';
                return (
                  <article
                    key={booking.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-5 transition-colors hover:border-neutral-300 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-4">
                      {booking.gymThumbnailUrl ? (
                        <img
                          src={booking.gymThumbnailUrl}
                          alt={pickLocalized(booking.gymName) || 'Gym'}
                          className="hidden h-20 w-20 shrink-0 rounded-xl object-cover sm:block"
                        />
                      ) : (
                        <span className="hidden h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-400 sm:flex">
                          <Ticket className="h-7 w-7" />
                        </span>
                      )}
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-neutral-950 px-2 py-0.5 font-mono text-xs font-bold text-white">
                            {booking.bookingCode}
                          </span>
                          <StatusBadge status={booking.status} />
                        </div>
                        <h3 className="mt-2 text-base font-extrabold text-neutral-950">
                          {pickLocalized(booking.gymName) || 'Nakhon Pathom Gym'}
                        </h3>
                        <p className="mt-0.5 text-xs font-semibold text-neutral-600">
                          Plan: {booking.planName}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-500">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {booking.preferredDate}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {booking.timeSlot}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                      <Link
                        href={`/bookings/${booking.bookingCode}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-neutral-950 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-red-600"
                      >
                        <Ticket className="h-3.5 w-3.5" />
                        QR Ticket
                      </Link>
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => handleCancelBooking(booking.id)}
                          disabled={busyId === booking.id}
                          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 px-4 py-2 text-xs font-bold text-neutral-700 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:opacity-60"
                        >
                          {busyId === booking.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5" />
                          )}
                          {t.account.cancelBooking}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Profile Info Tab */}
      {tab === 'profile' && (
        <section className="max-w-2xl rounded-3xl border border-neutral-200 bg-white p-7 sm:p-8">
          <h2 className="text-lg font-extrabold text-neutral-950">
            {t.account.profileTab}
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            Your active NakhonFit account details and role permissions.
          </p>

          <dl className="mt-6 divide-y divide-neutral-100 rounded-2xl border border-neutral-200 bg-neutral-50">
            <div className="flex flex-col justify-between gap-1 px-5 py-4 sm:flex-row sm:items-center">
              <dt className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                {t.auth.name}
              </dt>
              <dd className="text-sm font-bold text-neutral-950">{user.name || '—'}</dd>
            </div>
            <div className="flex flex-col justify-between gap-1 px-5 py-4 sm:flex-row sm:items-center">
              <dt className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                {t.auth.email}
              </dt>
              <dd className="text-sm font-semibold text-neutral-900">{user.email || '—'}</dd>
            </div>
            <div className="flex flex-col justify-between gap-1 px-5 py-4 sm:flex-row sm:items-center">
              <dt className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                Role
              </dt>
              <dd>
                <span className="inline-flex rounded-full bg-neutral-950 px-3 py-0.5 font-mono text-xs font-bold text-white">
                  {role}
                </span>
              </dd>
            </div>
            <div className="flex flex-col justify-between gap-1 px-5 py-4 sm:flex-row sm:items-center">
              <dt className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                Account ID
              </dt>
              <dd className="font-mono text-xs text-neutral-600">{user.id}</dd>
            </div>
          </dl>

          <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-neutral-200 bg-white p-4 text-xs text-neutral-600">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
            <span>
              Want to list and manage gyms in Nakhon Pathom? Register a partner account via{' '}
              <Link
                href="/register?role=GYM_OWNER"
                className="font-bold text-red-600 underline"
              >
                Partner Registration
              </Link>
              .
            </span>
          </div>
        </section>
      )}
    </div>
  );
}
