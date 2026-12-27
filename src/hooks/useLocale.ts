import { usePathname } from 'next/navigation';
import { i18n, type Locale } from '@/config/i18n';
import { RESERVED_STATIC_SEGMENTS } from '@/lib/constants';

export function useLocale() {
  const pathname = usePathname();
  const segments = pathname.split('/').filter(Boolean);
  const locale: Locale = i18n.locales.includes(segments[0] as Locale)
    ? (segments[0] as Locale)
    : i18n.defaultLocale;
  return locale;
}

export function extractBusinessNameFromPath(pathname: string): string | undefined {
  const segments = pathname.split('/').filter(Boolean);
  const hasLocale = segments[0] && i18n.locales.includes(segments[0] as Locale);
  const rawBusiness = hasLocale ? segments[1] : segments[0];
  if (!rawBusiness) return undefined;
  const decoded = decodeURIComponent(rawBusiness);
  if (RESERVED_STATIC_SEGMENTS.has(decoded.toLowerCase())) {
    return undefined;
  }
  return decoded;
}

export function useBusinessRoute() {
  const pathname = usePathname();
  const segments = pathname.split('/').filter(Boolean);
  const locale: Locale = i18n.locales.includes(segments[0] as Locale)
    ? (segments[0] as Locale)
    : i18n.defaultLocale;
  const businessName = extractBusinessNameFromPath(pathname);
  const getPath = (suffix = '') =>
    `${businessName ? `/${locale}/${encodeURIComponent(businessName)}` : `/${locale}`}${
      suffix ? `/${suffix.replace(/^\//, '')}` : ''
    }`;
  return { locale, businessName, getPath };
}
