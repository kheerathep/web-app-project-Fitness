'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { LocalizedString } from '@/types/domain';

const STORAGE_KEY = 'nakhonfit_compare';
const MAX_COMPARE = 3;

export interface CompareGymSummary {
  id: string;
  slug: string;
  name: LocalizedString;
  thumbnailUrl: string;
  district: string;
  startingPrice: number;
  priceUnit: 'day' | 'month';
}

interface CompareContextValue {
  ids: string[];
  gyms: CompareGymSummary[];
  add: (gym: CompareGymSummary) => boolean;
  remove: (id: string) => void;
  toggle: (gym: CompareGymSummary) => boolean;
  clear: () => void;
  has: (id: string) => boolean;
  isFull: boolean;
  maxItems: number;
}

const CompareContext = createContext<CompareContextValue | undefined>(undefined);

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [gyms, setGyms] = useState<CompareGymSummary[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setGyms(parsed.slice(0, MAX_COMPARE));
        }
      }
    } catch {
      // Ignore invalid localStorage payload
    }
  }, []);

  const persist = useCallback((next: CompareGymSummary[]) => {
    setGyms(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const add = useCallback(
    (gym: CompareGymSummary): boolean => {
      if (gyms.some((g) => g.id === gym.id)) return true;
      if (gyms.length >= MAX_COMPARE) return false;
      persist([...gyms, gym]);
      return true;
    },
    [gyms, persist]
  );

  const remove = useCallback(
    (id: string) => {
      persist(gyms.filter((g) => g.id !== id));
    },
    [gyms, persist]
  );

  const toggle = useCallback(
    (gym: CompareGymSummary): boolean => {
      if (gyms.some((g) => g.id === gym.id)) {
        persist(gyms.filter((g) => g.id !== gym.id));
        return true;
      }
      if (gyms.length >= MAX_COMPARE) return false;
      persist([...gyms, gym]);
      return true;
    },
    [gyms, persist]
  );

  const clear = useCallback(() => {
    persist([]);
  }, [persist]);

  const has = useCallback((id: string) => gyms.some((g) => g.id === id), [gyms]);

  const ids = useMemo(() => gyms.map((g) => g.id), [gyms]);

  const value = useMemo<CompareContextValue>(
    () => ({
      ids,
      gyms,
      add,
      remove,
      toggle,
      clear,
      has,
      isFull: gyms.length >= MAX_COMPARE,
      maxItems: MAX_COMPARE,
    }),
    [ids, gyms, add, remove, toggle, clear, has]
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare(): CompareContextValue {
  const ctx = useContext(CompareContext);
  if (!ctx) {
    throw new Error('useCompare must be used within a CompareProvider');
  }
  return ctx;
}
