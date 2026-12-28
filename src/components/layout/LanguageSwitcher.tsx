'use client';

import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { Locale } from '@/types/domain';

const LOCALES: Array<{ code: Locale; label: string }> = [
  { code: 'th', label: 'TH' },
  { code: 'en', label: 'EN' },
  { code: 'cn', label: 'CN' },
];

export function LanguageSwitcher({ className = '' }: { className?: string }) {
  const { lang, setLang } = useLanguage();

  return (
    <div
      className={`inline-flex items-center rounded-full border border-neutral-200 bg-neutral-100 p-0.5 text-xs font-semibold ${className}`}
      role="group"
      aria-label="Language switcher"
    >
      {LOCALES.map((item) => {
        const active = lang === item.code;
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => setLang(item.code)}
            className={`rounded-full px-2.5 py-1 transition-colors ${
              active
                ? 'bg-neutral-950 text-white shadow-sm'
                : 'text-neutral-600 hover:text-neutral-950'
            }`}
            aria-pressed={active}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
