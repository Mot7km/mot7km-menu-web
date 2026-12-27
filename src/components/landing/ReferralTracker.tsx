'use client';

import { useEffect } from 'react';
import { captureReferralFromUrl } from '@/lib/referral';

/**
 * Captures ?ref={slug}&utm_source=... when visitors land on mot7km.store
 * and persists attribution for 30 days in localStorage + cookie.
 */
export function ReferralTracker() {
  useEffect(() => {
    captureReferralFromUrl();
  }, []);

  return null;
}
