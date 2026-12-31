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

export const MOT7KM_BRAND = {
  nameAr: 'متحكم',
  nameEn: 'Mot7km',
  tagline: 'Smart Business Control',
  domain: LANDING_SITE_URL.replace(/\/+$/, ''),
  menuDomain: MENU_SITE_URL.replace(/\/+$/, ''),
  adminDomain: 'https://admin.mot7km.store',
  handle: '@mot7km',
  email: 'support@mot7km.store',
  whatsappNumber: '201289099780',
  whatsappDisplay: '01289099780',
  instapayNumber: '01278988474',
  trialDays: 14,
  foundingLimit: 30,
  foundingDiscountPct: 30,
  foundingProMonthlyEgp: 665,
  socials: {
    facebook: 'https://www.facebook.com/mot7km',
    instagram: 'https://www.instagram.com/mot7km',
    tiktok: 'https://www.tiktok.com/@mot7km',
    linkedin: 'https://www.linkedin.com/company/mot7km',
  },
} as const;

export function buildWhatsAppUrl(
  message: string,
  refCode?: string | null
): string {
  const cleanRef = refCode?.trim();
  const fullMessage = cleanRef ? `${message} (Ref: ${cleanRef})` : message;
  return `https://wa.me/${MOT7KM_BRAND.whatsappNumber}?text=${encodeURIComponent(
    fullMessage
  )}`;
}

export function formatEgp(value: number): string {
  return value.toLocaleString('en-US');
}

/**
 * Static routes under /[locale]/ that must never be interpreted as a tenant businessName.
 */
export const RESERVED_STATIC_SEGMENTS = new Set([
  'privacy',
  'terms',
  'delete-account',
  'preview',
]);
