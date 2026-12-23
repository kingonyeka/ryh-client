'use client';

import { useCallback, useSyncExternalStore } from 'react';

import { WEIGHT_UNITS, type WeightUnit } from '../units';

/** A display preference, not health data, so it's kept on this device (slice 7, user). */
const STORAGE_KEY = 'ryh.weightUnit';
const DEFAULT_UNIT: WeightUnit = 'kg';

const listeners = new Set<() => void>();
/** This page's choice, for when storage is off (private mode). */
let chosen: WeightUnit | null = null;

function read(): WeightUnit {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return WEIGHT_UNITS.find((unit) => unit === stored) ?? chosen ?? DEFAULT_UNIT;
  } catch {
    return chosen ?? DEFAULT_UNIT;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

/** kg or lb, the same on every weight screen; kg on the server and before hydration. */
export function useWeightUnit() {
  const unit = useSyncExternalStore(subscribe, read, () => DEFAULT_UNIT);

  const setUnit = useCallback((next: WeightUnit) => {
    chosen = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be off (private mode): `chosen` keeps it until the page closes.
    }
    listeners.forEach((listener) => listener());
  }, []);

  return [unit, setUnit] as const;
}
