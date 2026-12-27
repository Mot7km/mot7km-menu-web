// src/lib/constants.ts

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'https://mot7km.runasp.net';

export const DEFAULT_BUSINESS_NAME =
  process.env.NEXT_PUBLIC_DEFAULT_BUSINESS_NAME || 'mot7km';

export const DEFAULT_MENU_ID = 4;

export const LANDING_SITE_URL =
  process.env.NEXT_PUBLIC_LANDING_URL || 'https://mot7km.store';

export const MENU_SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://menu.mot7km.store';

/**
 * Static routes under /[locale]/ that must never be interpreted as a tenant businessName.
 */
export const RESERVED_STATIC_SEGMENTS = new Set([
  'privacy',
  'terms',
  'delete-account',
]);
