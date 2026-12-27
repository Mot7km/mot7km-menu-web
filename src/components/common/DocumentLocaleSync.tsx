'use client';

import { useEffect } from 'react';

interface DocumentLocaleSyncProps {
  locale: string;
}

/**
 * Synchronizes document lang, dir, and base font family during client-side
 * locale navigation between /ar and /en without duplicating <html>/<body> tags.
 */
export function DocumentLocaleSync({ locale }: DocumentLocaleSyncProps) {
  useEffect(() => {
    const isRTL = locale === 'ar';
    const root = document.documentElement;
    root.lang = locale;
    root.dir = isRTL ? 'rtl' : 'ltr';
    document.body.style.fontFamily = isRTL
      ? 'var(--font-arabic)'
      : 'var(--font-english)';
  }, [locale]);

  return null;
}
