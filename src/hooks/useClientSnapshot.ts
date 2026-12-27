'use client';

import { useSyncExternalStore } from 'react';

const noopSubscribe = () => () => {};

/**
 * SSR-safe mounted check without triggering React 19 set-state-in-effect lint errors.
 */
export function useIsMounted(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}

function subscribeToHistoryOrHash(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('popstate', callback);
  window.addEventListener('hashchange', callback);
  return () => {
    window.removeEventListener('popstate', callback);
    window.removeEventListener('hashchange', callback);
  };
}

/**
 * SSR-safe reader for a single URL query parameter (?key=value).
 */
export function useUrlSearchParam(key: string): string | null {
  const search = useSyncExternalStore(
    subscribeToHistoryOrHash,
    () => (typeof window !== 'undefined' ? window.location.search : ''),
    () => ''
  );

  if (!search) return null;
  const val = new URLSearchParams(search).get(key)?.trim();
  return val || null;
}

/**
 * SSR-safe reader for current window.location.hash.
 */
export function useUrlHash(): string {
  return useSyncExternalStore(
    subscribeToHistoryOrHash,
    () => (typeof window !== 'undefined' ? window.location.hash : ''),
    () => ''
  );
}
