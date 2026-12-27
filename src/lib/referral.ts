// src/lib/referral.ts
'use client';

const REFERRAL_STORAGE_KEY = 'mot7km_referral_attribution';
const REFERRAL_COOKIE_NAME = 'mot7km_ref';
const UTM_SOURCE_COOKIE_NAME = 'mot7km_utm_source';
const TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const TTL_SECONDS = 30 * 24 * 60 * 60;

export interface ReferralAttribution {
  ref: string;
  utmSource: string;
  utmMedium?: string;
  utmCampaign?: string;
  capturedAt: string;
  expiresAt: number;
}

function setCookie(name: string, value: string, maxAgeSeconds: number): void {
  if (typeof document === 'undefined') return;
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax${secure}`;
}

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const prefix = `${name}=`;
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      try {
        return decodeURIComponent(trimmed.slice(prefix.length));
      } catch {
        return trimmed.slice(prefix.length);
      }
    }
  }
  return null;
}

/**
 * Captures ?ref={slug} and ?utm_source=... from the URL and persists them
 * in both localStorage and cookies for 30 days.
 */
export function captureReferralFromUrl(): ReferralAttribution | null {
  if (typeof window === 'undefined') return null;

  const params = new URLSearchParams(window.location.search);
  const ref = params.get('ref')?.trim();
  const utmSource = params.get('utm_source')?.trim();
  const utmMedium = params.get('utm_medium')?.trim();
  const utmCampaign = params.get('utm_campaign')?.trim();

  if (!ref && !utmSource) {
    return getStoredReferral();
  }

  const existing = getStoredReferral();
  const attribution: ReferralAttribution = {
    ref: ref || existing?.ref || '',
    utmSource: utmSource || existing?.utmSource || 'qr_footer',
    utmMedium: utmMedium || existing?.utmMedium,
    utmCampaign: utmCampaign || existing?.utmCampaign,
    capturedAt: new Date().toISOString(),
    expiresAt: Date.now() + TTL_MS,
  };

  try {
    window.localStorage.setItem(REFERRAL_STORAGE_KEY, JSON.stringify(attribution));
  } catch {
    // Ignore storage quota / privacy mode errors
  }

  if (attribution.ref) {
    setCookie(REFERRAL_COOKIE_NAME, attribution.ref, TTL_SECONDS);
  }
  if (attribution.utmSource) {
    setCookie(UTM_SOURCE_COOKIE_NAME, attribution.utmSource, TTL_SECONDS);
  }

  return attribution;
}

/**
 * Retrieves the currently valid (non-expired) referral attribution,
 * checking localStorage first and falling back to cookies.
 */
export function getStoredReferral(): ReferralAttribution | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(REFERRAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ReferralAttribution;
      if (parsed && parsed.expiresAt && parsed.expiresAt > Date.now() && (parsed.ref || parsed.utmSource)) {
        return parsed;
      }
      window.localStorage.removeItem(REFERRAL_STORAGE_KEY);
    }
  } catch {
    // Fallback to cookie
  }

  const cookieRef = getCookie(REFERRAL_COOKIE_NAME);
  const cookieUtm = getCookie(UTM_SOURCE_COOKIE_NAME);
  if (cookieRef || cookieUtm) {
    return {
      ref: cookieRef || '',
      utmSource: cookieUtm || 'qr_footer',
      capturedAt: new Date().toISOString(),
      expiresAt: Date.now() + TTL_MS,
    };
  }

  return null;
}
