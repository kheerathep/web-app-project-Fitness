'use client';

import React, { useState } from 'react';
import { Star } from 'lucide-react';

interface RatingStarsProps {
  rating: number;
  max?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showValue?: boolean;
  reviewCount?: number;
  interactive?: boolean;
  onChange?: (value: number) => void;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<RatingStarsProps['size']>, string> = {
  xs: 'h-3 w-3',
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  lg: 'h-6 w-6',
};

export function RatingStars({
  rating,
  max = 5,
  size = 'sm',
  showValue = false,
  reviewCount,
  interactive = false,
  onChange,
  className = '',
}: RatingStarsProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const displayRating = hovered !== null ? hovered : rating;
  const iconClass = SIZE_CLASSES[size];

  if (interactive) {
    return (
      <div
        className={`inline-flex items-center gap-1 ${className}`}
        onMouseLeave={() => setHovered(null)}
        role="radiogroup"
        aria-label="Rating"
      >
        {Array.from({ length: max }, (_, idx) => {
          const val = idx + 1;
          const active = val <= displayRating;
          return (
            <button
              key={val}
              type="button"
              onClick={() => onChange?.(val)}
              onMouseEnter={() => setHovered(val)}
              className="rounded p-0.5 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
              role="radio"
              aria-checked={Math.round(rating) === val}
              aria-label={`${val} star${val === 1 ? '' : 's'}`}
            >
              <Star
                className={`${iconClass} transition-colors ${
                  active
                    ? 'fill-red-600 text-red-600'
                    : 'fill-neutral-100 text-neutral-300'
                }`}
              />
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-1 ${className}`}>
      <div className="inline-flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: max }, (_, idx) => {
          const fillRatio = Math.max(0, Math.min(1, displayRating - idx));
          if (fillRatio >= 0.75) {
            return (
              <Star
                key={idx}
                className={`${iconClass} fill-neutral-950 text-neutral-950`}
              />
            );
          }
          if (fillRatio >= 0.25) {
            return (
              <span key={idx} className={`relative inline-block ${iconClass}`}>
                <Star className={`${iconClass} fill-neutral-200 text-neutral-200`} />
                <span className="absolute inset-0 w-1/2 overflow-hidden">
                  <Star className={`${iconClass} fill-neutral-950 text-neutral-950`} />
                </span>
              </span>
            );
          }
          return (
            <Star
              key={idx}
              className={`${iconClass} fill-neutral-200 text-neutral-200`}
            />
          );
        })}
      </div>
      {showValue && (
        <span className="text-sm font-bold text-neutral-950 tabular-nums">
          {rating > 0 ? rating.toFixed(1) : 'New'}
        </span>
      )}
      {typeof reviewCount === 'number' && (
        <span className="text-xs font-medium text-neutral-500 tabular-nums">
          ({reviewCount})
        </span>
      )}
    </div>
  );
}
