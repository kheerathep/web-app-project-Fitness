'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Heart, Loader2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface FavoriteButtonProps {
  gymId: string;
  initialFavorited?: boolean;
  onToggle?: (favorited: boolean) => void;
  variant?: 'icon' | 'pill';
  className?: string;
}

export function FavoriteButton({
  gymId,
  initialFavorited = false,
  onToggle,
  variant = 'icon',
  className = '',
}: FavoriteButtonProps) {
  const { status } = useSession();
  const router = useRouter();
  const { t } = useLanguage();
  const [favorited, setFavorited] = useState(initialFavorited);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setFavorited(initialFavorited);
  }, [initialFavorited]);

  async function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    if (status !== 'authenticated') {
      const next = typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/';
      router.push(`/login?callbackUrl=${encodeURIComponent(next)}`);
      return;
    }

    if (loading) return;
    setLoading(true);
    const optimistic = !favorited;
    setFavorited(optimistic);

    try {
      const res = await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gymId }),
      });

      if (res.status === 401) {
        setFavorited(!optimistic);
        router.push('/login');
        return;
      }

      const json = await res.json();
      if (!res.ok || !json?.success) {
        setFavorited(!optimistic);
        return;
      }

      const nextVal = Boolean(json.data?.favorited);
      setFavorited(nextVal);
      onToggle?.(nextVal);
    } catch {
      setFavorited(!optimistic);
    } finally {
      setLoading(false);
    }
  }

  const label = favorited ? t.discovery.savedFavorite : t.discovery.saveFavorite;

  if (variant === 'pill') {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        aria-pressed={favorited}
        aria-label={label}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
          favorited
            ? 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
            : 'border-neutral-200 bg-white text-neutral-800 hover:border-neutral-400 hover:bg-neutral-50'
        } ${className}`}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Heart className={`h-4 w-4 ${favorited ? 'fill-red-600 text-red-600' : ''}`} />
        )}
        <span>{label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      aria-pressed={favorited}
      aria-label={label}
      title={label}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition-all ${
        favorited
          ? 'border-red-600 bg-red-600 text-white shadow-sm'
          : 'border-white/70 bg-white/90 text-neutral-800 hover:bg-white hover:text-red-600'
      } ${className}`}
    >
      {loading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Heart className={`h-4 w-4 ${favorited ? 'fill-white' : ''}`} />
      )}
    </button>
  );
}
