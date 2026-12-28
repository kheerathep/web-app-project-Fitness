'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Locale, LocalizedString } from '@/types/domain';
import { dictionaries, pickLocalizedText, type Dictionary } from '@/lib/i18n/dictionary';

const STORAGE_KEY = 'nakhonfit_locale';

interface LanguageContextValue {
  lang: Locale;
  setLang: (locale: Locale) => void;
  t: Dictionary;
  pickLocalized: (value: LocalizedString | string | undefined | null) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

function isValidLocale(val: string | null): val is Locale {
  return val === 'th' || val === 'en' || val === 'cn';
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Locale>('en');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (isValidLocale(saved)) {
        setLangState(saved);
        document.documentElement.lang = saved === 'cn' ? 'zh-CN' : saved;
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const setLang = useCallback((locale: Locale) => {
    setLangState(locale);
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
      document.documentElement.lang = locale === 'cn' ? 'zh-CN' : locale;
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const pickLocalized = useCallback(
    (value: LocalizedString | string | undefined | null) => pickLocalizedText(value, lang),
    [lang]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      t: dictionaries[lang],
      pickLocalized,
    }),
    [lang, setLang, pickLocalized]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
