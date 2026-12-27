'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import {
  MapPin,
  Phone,
  UtensilsCrossed,
  ArrowRight,
  ArrowLeft,
  Store,
  RefreshCw,
} from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { useIsMounted } from '@/hooks/useClientSnapshot';
import { parseThemePalettes } from '@/config/theme';
import { useGetBusinessInfosQuery } from '@/store/menuApi';

export function LandingFeaturedMenus() {
  const t = useTranslations('landing.featuredMenus');
  const locale = useLocale();
  const isRTL = locale === 'ar';
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const { resolvedTheme } = useTheme();
  const mounted = useIsMounted();
  const isDark = mounted ? resolvedTheme === 'dark' : false;

  const [pageNumber, setPageNumber] = useState<number>(1);
  const pageSize = 9;

  const { data: apiData, isLoading, isError, refetch } = useGetBusinessInfosQuery({
    pageNumber,
    pageSize,
  });

  const businesses = useMemo(() => apiData?.items || [], [apiData]);

  return (
    <section
      id="clients"
      className="border-t border-(--lp-border) bg-(--lp-bg-alt) py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold text-(--lp-accent)">
            {isRTL ? 'نماذج حية من عملائنا' : 'Live Partner Showcase'}
          </p>
          <h2 className="mt-2.5 text-balance text-2xl sm:text-4xl font-extrabold tracking-tight leading-[1.18] text-(--lp-ink)">
            {t('title')}
          </h2>
          <p className="mt-3 text-pretty text-sm sm:text-base leading-relaxed text-(--lp-ink-secondary)">
            {t('description')}
          </p>
        </div>

        {/* Loading State */}
        {isLoading && !apiData ? (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="flex flex-col w-full rounded-3xl border border-(--lp-border) bg-(--lp-surface) overflow-hidden animate-pulse"
              >
                <div className="w-full aspect-16/9 bg-(--lp-bg-alt)" />
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="h-5 w-2/3 bg-(--lp-bg-alt) rounded-lg" />
                    <div className="h-4 w-full bg-(--lp-bg-alt) rounded-lg" />
                  </div>
                  <div className="h-11 w-full bg-(--lp-bg-alt) rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ) : isError && businesses.length === 0 ? (
          /* Error State with clear recovery */
          <div className="mt-12 flex flex-col items-center justify-center rounded-3xl border border-(--lp-border) bg-(--lp-surface) p-10 text-center">
            <Store className="h-8 w-8 text-(--lp-accent) mb-3" />
            <h3 className="text-base sm:text-lg font-bold text-(--lp-ink)">
              {isRTL ? 'تعذّر تحميل القوائم الحية الآن' : 'Could not load live menus right now'}
            </h3>
            <p className="mt-1.5 text-sm text-(--lp-ink-secondary) max-w-md">
              {isRTL
                ? 'تحقق من اتصالك وأعد المحاولة لعرض قوائم المطاعم والكافيهات الشريكة.'
                : 'Check your connection and retry to view live partner menus.'}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="focus-ring mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-(--lp-primary) hover:bg-(--lp-primary-hover) px-6 text-sm font-bold text-(--lp-on-primary) transition-colors cursor-pointer"
            >
              <RefreshCw size={15} />
              <span>{isRTL ? 'إعادة المحاولة' : 'Try again'}</span>
            </button>
          </div>
        ) : businesses.length === 0 ? (
          /* Empty State */
          <div className="mt-12 flex flex-col items-center justify-center rounded-3xl border border-(--lp-border) bg-(--lp-surface) p-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-(--lp-accent-soft) text-(--lp-accent) mb-4">
              <Store className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-(--lp-ink)">{t('emptyTitle')}</h3>
            <p className="mt-1.5 text-sm text-(--lp-ink-secondary) max-w-md">
              {t('emptyDescription')}
            </p>
          </div>
        ) : (
          /* Unified Apple-Grade Partner Cards (zero dynamic font injection, unified contrast) */
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {businesses.map((item) => {
              const menuUrl = `/${locale}/${encodeURIComponent(item.businessName)}`;
              const displayName = item.displayBusinessName || item.businessName;
              const description = item.businessDescription || '';

              const palettes = parseThemePalettes(item.businessIdentity?.colors);
              const brandAccent = isDark ? palettes.dark.primary : palettes.light.primary;

              const cover = item.header?.backGroundImage || item.header?.coverUrl || null;
              const logo =
                item.header?.logo || item.header?.logoUrl || item.businessIdentity?.logo || null;
              const locationText = item.header?.addressDetails?.formattedAddress || '';
              const phoneNumber = item.header?.phoneNumber;

              return (
                <Link
                  key={item.businessName}
                  href={menuUrl}
                  className="focus-ring group flex flex-col w-full h-full overflow-hidden rounded-3xl border border-(--lp-border) bg-(--lp-surface) shadow-(--lp-shadow-card) transition-transform duration-200 hover:-translate-y-1"
                >
                  {/* Cover Media with crisp 1px inner edge outline */}
                  <div className="relative w-full aspect-16/9 overflow-hidden bg-(--lp-bg-alt) shrink-0">
                    {cover ? (
                      <Image
                        src={cover}
                        alt={displayName}
                        fill
                        loading="lazy"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-(--lp-bg-alt) text-(--lp-ink-muted)">
                        <UtensilsCrossed size={28} strokeWidth={1.5} />
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/60 via-black/15 to-transparent outline -outline-offset-1 outline-black/10 dark:outline-white/10"
                    />

                    {locationText && (
                      <div className="absolute bottom-3 inset-s-3 inline-flex max-w-[82%] items-center gap-1.5 rounded-full bg-black/70 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                        <MapPin size={12} className="shrink-0" />
                        <span className="truncate">{locationText}</span>
                      </div>
                    )}
                  </div>

                  {/* Unified Card Content */}
                  <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-3">
                        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-(--lp-border) bg-(--lp-bg-alt)">
                          {logo ? (
                            <Image
                              src={logo}
                              alt={`${displayName} logo`}
                              fill
                              loading="lazy"
                              className="object-cover"
                              sizes="48px"
                            />
                          ) : (
                            <span className="text-base font-extrabold text-(--lp-accent)">
                              {displayName.slice(0, 1)}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-base font-extrabold text-(--lp-ink) group-hover:text-(--lp-accent) transition-colors">
                            {displayName}
                          </h3>
                          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-(--lp-ink-secondary)">
                            <span
                              aria-hidden="true"
                              className="h-2 w-2 rounded-full shrink-0"
                              style={{ backgroundColor: brandAccent }}
                            />
                            <span dir="ltr" className="truncate font-mono">
                              @{item.businessName}
                            </span>
                          </div>
                        </div>
                      </div>

                      {description && (
                        <p className="text-sm line-clamp-2 leading-relaxed text-(--lp-ink-secondary)">
                          {description}
                        </p>
                      )}

                      {phoneNumber && (
                        <div className="flex items-center gap-1.5 text-xs font-medium text-(--lp-ink-secondary)">
                          <Phone size={13} className="text-(--lp-accent) shrink-0" />
                          <span dir="ltr" className="font-mono tabular-nums">
                            {phoneNumber}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Clear Full-Width Action Bar */}
                    <div className="mt-auto flex min-h-11 items-center justify-between rounded-2xl border border-(--lp-border) bg-(--lp-bg-alt) px-4 text-sm font-bold text-(--lp-ink) transition-colors group-hover:border-(--lp-accent-border) group-hover:bg-(--lp-accent-soft) group-hover:text-(--lp-accent)">
                      <span className="inline-flex items-center gap-2">
                        <UtensilsCrossed size={15} />
                        <span>{t('viewMenu')}</span>
                      </span>
                      <ArrowIcon size={16} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Pagination (44px+ touch targets) */}
        {apiData && apiData.totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
              disabled={!apiData.hasPreviousPage || pageNumber <= 1}
              className="focus-ring min-h-11 rounded-full border border-(--lp-border-strong) bg-(--lp-surface) px-5 text-sm font-semibold text-(--lp-ink) hover:bg-(--lp-bg) disabled:opacity-40 cursor-pointer"
            >
              {t('previousPage')}
            </button>
            <span className="px-2 text-sm font-semibold text-(--lp-ink-secondary) tabular-nums">
              {t('pageOf', { current: apiData.pageNumber, total: apiData.totalPages })}
            </span>
            <button
              type="button"
              onClick={() => setPageNumber((p) => Math.min(apiData.totalPages, p + 1))}
              disabled={!apiData.hasNextPage || pageNumber >= apiData.totalPages}
              className="focus-ring min-h-11 rounded-full border border-(--lp-border-strong) bg-(--lp-surface) px-5 text-sm font-semibold text-(--lp-ink) hover:bg-(--lp-bg) disabled:opacity-40 cursor-pointer"
            >
              {t('nextPage')}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
