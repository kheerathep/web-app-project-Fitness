'use client';

import React, { useState } from 'react';
import { Check, Scale } from 'lucide-react';
import { useCompare, type CompareGymSummary } from '@/contexts/CompareContext';
import { useLanguage } from '@/contexts/LanguageContext';

interface CompareToggleProps {
  gym: CompareGymSummary;
  variant?: 'icon' | 'pill';
  className?: string;
}

export function CompareToggle({
  gym,
  variant = 'icon',
  className = '',
}: CompareToggleProps) {
  const { has, toggle, isFull } = useCompare();
  const { t } = useLanguage();
  const [limitFlash, setLimitFlash] = useState(false);

  const selected = has(gym.id);

  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    const ok = toggle(gym);
    if (!ok) {
      setLimitFlash(true);
      setTimeout(() => setLimitFlash(false), 1800);
    }
  }

  const label = selected ? t.discovery.removeFromCompare : t.discovery.addToCompare;
  const titleText = !selected && isFull ? t.compare.maxReached : label;

  if (variant === 'pill') {
    return (
      <div className="relative inline-flex">
        <button
          type="button"
          onClick={handleClick}
          aria-pressed={selected}
          title={titleText}
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
            selected
              ? 'border-neutral-950 bg-neutral-950 text-white hover:bg-neutral-800'
              : 'border-neutral-200 bg-white text-neutral-800 hover:border-neutral-400 hover:bg-neutral-50'
          } ${className}`}
        >
          {selected ? <Check className="h-4 w-4" /> : <Scale className="h-4 w-4" />}
          <span>{label}</span>
        </button>
        {limitFlash && (
          <span className="absolute -top-9 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-lg bg-neutral-950 px-2.5 py-1 text-[11px] font-semibold text-white shadow-lg">
            {t.compare.maxReached}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="relative inline-flex">
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={selected}
        aria-label={titleText}
        title={titleText}
        className={`inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition-all ${
          selected
            ? 'border-neutral-950 bg-neutral-950 text-white shadow-sm'
            : 'border-white/70 bg-white/90 text-neutral-800 hover:bg-white hover:text-neutral-950'
        } ${className}`}
      >
        {selected ? <Check className="h-3.5 w-3.5" /> : <Scale className="h-3.5 w-3.5" />}
      </button>
      {limitFlash && (
        <span className="absolute -bottom-8 right-0 z-30 whitespace-nowrap rounded-md bg-neutral-950 px-2 py-0.5 text-[10px] font-semibold text-white shadow-md">
          {t.compare.maxReached}
        </span>
      )}
    </div>
  );
}
