'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { Loader2, MessageSquare, Pencil, Trash2 } from 'lucide-react';
import type { RatingBreakdown, ReviewDTO } from '@/types/domain';
import { useLanguage } from '@/contexts/LanguageContext';
import { RatingStars } from './RatingStars';

interface ReviewSectionProps {
  gymId: string;
  initialBreakdown?: RatingBreakdown;
  onRatingUpdated?: (breakdown: RatingBreakdown) => void;
}

const EMPTY_BREAKDOWN: RatingBreakdown = {
  5: 0,
  4: 0,
  3: 0,
  2: 0,
  1: 0,
  total: 0,
  average: 0,
};

export function ReviewSection({
  gymId,
  initialBreakdown,
  onRatingUpdated,
}: ReviewSectionProps) {
  const { data: session, status } = useSession();
  const { lang, t } = useLanguage();
  const dateLocale = lang === 'th' ? 'th-TH' : lang === 'cn' ? 'zh-CN' : 'en-US';

  const [reviews, setReviews] = useState<ReviewDTO[]>([]);
  const [breakdown, setBreakdown] = useState<RatingBreakdown>(initialBreakdown ?? EMPTY_BREAKDOWN);
  const [userReview, setUserReview] = useState<ReviewDTO | null>(null);
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/gyms/${encodeURIComponent(gymId)}/reviews`, {
        cache: 'no-store',
      });
      if (!res.ok) return;
      const json = await res.json();
      if (json?.success && json.data) {
        setReviews(json.data.reviews || []);
        const nextBreakdown: RatingBreakdown = json.data.ratingBreakdown || EMPTY_BREAKDOWN;
        setBreakdown(nextBreakdown);
        onRatingUpdated?.(nextBreakdown);
        const mine: ReviewDTO | null = json.data.userReview || null;
        setUserReview(mine);
        if (mine) {
          setRating(mine.rating);
          setComment(mine.comment);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [gymId, onRatingUpdated]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (comment.trim().length < 5) {
      setError('Comment must be at least 5 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/gyms/${encodeURIComponent(gymId)}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, comment: comment.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setError(json?.details?.[0]?.message || json?.error || t.common.error);
        return;
      }
      setEditing(false);
      await loadReviews();
    } catch {
      setError(t.common.error);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(reviewId: string) {
    setDeletingId(reviewId);
    setError(null);
    try {
      const res = await fetch(
        `/api/gyms/${encodeURIComponent(gymId)}/reviews/${encodeURIComponent(reviewId)}`,
        { method: 'DELETE' }
      );
      if (res.ok) {
        setComment('');
        setRating(5);
        setEditing(false);
        await loadReviews();
      }
    } finally {
      setDeletingId(null);
    }
  }

  const showForm = status === 'authenticated' && (!userReview || editing);

  return (
    <section id="reviews" className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold tracking-tight text-neutral-950 sm:text-2xl">
          {t.gymDetail.reviewsTitle}
        </h2>
        <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-bold text-neutral-700 tabular-nums">
          {breakdown.total} {t.discovery.reviews}
        </span>
      </div>

      {/* Rating breakdown summary */}
      <div className="mt-6 grid gap-6 rounded-2xl border border-neutral-100 bg-neutral-50 p-5 sm:grid-cols-[auto,1fr] sm:items-center">
        <div className="flex flex-col items-center sm:pr-6 sm:border-r sm:border-neutral-200">
          <span className="text-5xl font-extrabold tracking-tight text-neutral-950 tabular-nums">
            {breakdown.total > 0 ? breakdown.average.toFixed(1) : '—'}
          </span>
          <RatingStars rating={breakdown.average} size="md" className="mt-2" />
          <span className="mt-1 text-xs font-semibold text-neutral-500">
            {breakdown.total} {t.discovery.reviews}
          </span>
        </div>

        <div className="space-y-2">
          {([5, 4, 3, 2, 1] as const).map((star) => {
            const count = breakdown[star] ?? 0;
            const pct = breakdown.total > 0 ? Math.round((count / breakdown.total) * 100) : 0;
            return (
              <div key={star} className="flex items-center gap-3 text-xs font-semibold">
                <span className="w-6 text-right text-neutral-700 tabular-nums">{star}★</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-neutral-200">
                  <div
                    className="h-full rounded-full bg-red-600 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-10 text-right text-neutral-500 tabular-nums">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Write / edit review area */}
      <div className="mt-6">
        {status !== 'authenticated' ? (
          <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5 text-sm font-medium text-neutral-700">
              <MessageSquare className="h-4 w-4 text-red-600" />
              <span>{t.gymDetail.loginToReview}</span>
            </div>
            <Link
              href={`/login?callbackUrl=${encodeURIComponent(`/gyms/${gymId}`)}`}
              className="rounded-full bg-neutral-950 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-red-600"
            >
              {t.nav.login}
            </Link>
          </div>
        ) : userReview && !editing ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-red-600">
                {t.gymDetail.yourRating}
              </p>
              <RatingStars rating={userReview.rating} size="sm" showValue />
              <p className="text-sm text-neutral-700">{userReview.comment}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setRating(userReview.rating);
                  setComment(userReview.comment);
                  setEditing(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-3.5 py-1.5 text-xs font-bold text-neutral-800 hover:bg-neutral-100"
              >
                <Pencil className="h-3.5 w-3.5" />
                {t.common.edit}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(userReview.id)}
                disabled={deletingId === userReview.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {t.common.delete}
              </button>
            </div>
          </div>
        ) : showForm ? (
          <form
            onSubmit={handleSubmit}
            className="space-y-3 rounded-xl border border-neutral-200 bg-white p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-neutral-950">
                {t.gymDetail.writeReview}
              </h3>
              <RatingStars rating={rating} interactive onChange={setRating} size="md" />
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                {error}
              </p>
            )}

            <textarea
              rows={3}
              required
              minLength={5}
              maxLength={1000}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t.gymDetail.commentPlaceholder}
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-950 focus:border-neutral-950 focus:bg-white focus:outline-none"
            />

            <div className="flex items-center justify-end gap-2">
              {editing && (
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded-full border border-neutral-200 px-4 py-2 text-xs font-bold text-neutral-700 hover:bg-neutral-50"
                >
                  {t.common.cancel}
                </button>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-5 py-2 text-xs font-bold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {t.gymDetail.submitReview}
              </button>
            </div>
          </form>
        ) : null}
      </div>

      {/* Review list */}
      <div className="mt-6 space-y-4">
        {loading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2].map((i) => (
              <div key={i} className="rounded-xl border border-neutral-100 p-4">
                <div className="h-4 w-32 rounded bg-neutral-200" />
                <div className="mt-2 h-3 w-full rounded bg-neutral-100" />
              </div>
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <p className="py-8 text-center text-sm font-medium text-neutral-500">
            {t.gymDetail.noReviewsYet}
          </p>
        ) : (
          reviews.map((rev) => {
            const canDelete =
              session?.user?.role === 'ADMIN' || session?.user?.id === rev.userId;
            return (
              <article
                key={rev.id}
                className="rounded-xl border border-neutral-200 bg-white p-4 transition-colors hover:border-neutral-300"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {rev.userAvatar ? (
                      <img
                        src={rev.userAvatar}
                        alt={rev.userName}
                        className="h-9 w-9 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-950 text-xs font-bold uppercase text-white">
                        {(rev.userName || 'M').charAt(0)}
                      </span>
                    )}
                    <div>
                      <p className="text-sm font-bold text-neutral-950">{rev.userName}</p>
                      <div className="flex items-center gap-2">
                        <RatingStars rating={rev.rating} size="xs" />
                        <span className="text-[11px] font-medium text-neutral-400">
                          {new Date(rev.createdAt).toLocaleDateString(dateLocale, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>
                  </div>

                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDelete(rev.id)}
                      disabled={deletingId === rev.id}
                      aria-label={t.common.delete}
                      className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <p className="mt-3 text-sm leading-relaxed text-neutral-700">{rev.comment}</p>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
