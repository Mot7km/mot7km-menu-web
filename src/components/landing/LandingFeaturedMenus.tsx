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
  ArrowUpRight,
  Store,
  RefreshCw,
} from 'lucide-react';
import { parseThemePalettes } from '@/config/theme';
import { useGetBusinessInfosQuery } from '@/store/menuApi';
import { MOT7KM_BRAND } from '@/lib/constants';
import LtrNumber from '@/components/landing/ui/LtrNumber';
import SpotlightCard from '@/components/landing/ui/SpotlightCard';
import ScrollHorizonDivider from '@/components/landing/ui/ScrollHorizonDivider';

export function LandingFeaturedMenus() {
  const t = useTranslations('landing.featuredMenus');
  const locale = useLocale();
  const isRTL = locale === 'ar';
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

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
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative py-20 sm:py-24 lg:py-28 bg-transparent overflow-x-clip"
    >
      <div className="mx-auto w-full max-w-(--container-max) px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/3.5 border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.10)] backdrop-blur-md mb-4">
            <LtrNumber className="text-[10.5px] font-bold text-(--sky-soft)">03</LtrNumber>
            <span aria-hidden="true" className="w-px h-3 bg-white/14" />
            <Store size={13} className="text-(--mot7km-glow) shrink-0" aria-hidden="true" />
            <span className="eyebrow-latin text-[11px] font-semibold text-(--text-secondary)">
              {isRTL ? 'نماذج حيّة من عملائنا' : 'LIVE PARTNER SHOWCASE'}
            </span>
          </div>

          <h2
            className={`font-display font-extrabold text-[clamp(1.65rem,3vw,2.55rem)] heading-metallic mb-3.5 ${
              isRTL ? 'leading-[1.28] tracking-normal' : 'leading-[1.14] tracking-[-0.025em]'
            }`}
          >
            {t('title')}
          </h2>
          <p className="text-sm sm:text-base text-(--text-secondary) leading-[1.7]">
            {t('description')}
          </p>
        </div>

        {/* Loading Skeleton */}
        {isLoading && !apiData ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="flex flex-col w-full rounded-[22px] border border-white/10 bg-[#0A1124]/80 overflow-hidden animate-pulse"
              >
                <div className="w-full aspect-16/9 bg-white/5" />
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="h-5 w-2/3 bg-white/6 rounded-lg" />
                    <div className="h-4 w-full bg-white/5 rounded-lg" />
                  </div>
                  <div className="h-11 w-full bg-white/5 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : isError && businesses.length === 0 ? (
          <SpotlightCard
            variant="default"
            radiusClass="rounded-[24px]"
            innerRadiusClass="rounded-[22.5px]"
            innerClassName="p-10 text-center flex flex-col items-center"
          >
            <Store className="h-8 w-8 text-(--mot7km-glow) mb-3" />
            <h3 className="text-base sm:text-lg font-bold text-white">
              {isRTL ? 'تعذّر تحميل القوائم الحية الآن' : 'Could not load live menus right now'}
            </h3>
            <p className="mt-1.5 text-sm text-(--text-secondary) max-w-md">
              {isRTL
                ? 'تحقق من اتصالك وأعد المحاولة لعرض قوائم المطاعم والكافيهات الشريكة.'
                : 'Check your connection and retry to view live partner menus.'}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl btn-primary px-6 text-sm font-bold cursor-pointer"
            >
              <RefreshCw size={15} />
              <span>{isRTL ? 'إعادة المحاولة' : 'Try again'}</span>
            </button>
          </SpotlightCard>
        ) : businesses.length === 0 ? (
          <SpotlightCard
            variant="default"
            radiusClass="rounded-[24px]"
            innerRadiusClass="rounded-[22.5px]"
            innerClassName="p-12 text-center flex flex-col items-center"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-(--brand-ocean)/20 border border-(--mot7km-glow)/30 text-(--sky-soft) mb-4">
              <Store className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white">{t('emptyTitle')}</h3>
            <p className="mt-1.5 text-sm text-(--text-secondary) max-w-md">
              {t('emptyDescription')}
            </p>
          </SpotlightCard>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {businesses.map((item) => {
              const menuUrl = `/${locale}/${encodeURIComponent(item.businessName)}`;
              const displayName = item.displayBusinessName || item.businessName;
              const description = item.businessDescription || '';
              const palettes = parseThemePalettes(item.businessIdentity?.colors);
              const brandAccent = palettes.dark.primary;
              const cover = item.header?.backGroundImage || item.header?.coverUrl || null;
              const logo =
                item.header?.logo || item.header?.logoUrl || item.businessIdentity?.logo || null;
              const locationText = item.header?.addressDetails?.formattedAddress || '';
              const phoneNumber = item.header?.phoneNumber;

              return (
                <Link
                  key={item.businessName}
                  href={menuUrl}
                  className="group flex flex-col h-full rounded-[24px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--mot7km-glow)"
                >
                  <SpotlightCard
                    variant="default"
                    radiusClass="rounded-[24px]"
                    innerRadiusClass="rounded-[22.5px]"
                    className="h-full transition-transform duration-200 hover-elevate"
                    innerClassName="flex flex-col h-full"
                  >
                    <div className="relative w-full aspect-16/9 overflow-hidden bg-[#040813] shrink-0">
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
                        <div className="flex h-full w-full items-center justify-center bg-white/3 text-(--text-muted)">
                          <UtensilsCrossed size={28} strokeWidth={1.5} />
                        </div>
                      )}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#070B16]/85 via-black/20 to-transparent"
                      />
                      {locationText && (
                        <div className="absolute bottom-3 start-3 inline-flex max-w-[82%] items-center gap-1.5 rounded-full bg-[#040813]/82 border border-white/12 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
                          <MapPin size={12} className="text-(--sky-soft) shrink-0" />
                          <span className="truncate">{locationText}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-3">
                          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/12 bg-[#040813]">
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
                              <span className="text-base font-extrabold text-(--sky-soft)">
                                {displayName.slice(0, 1)}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="truncate text-base font-bold text-white group-hover:text-(--sky-soft) transition-colors">
                              {displayName}
                            </h3>
                            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-(--text-muted)">
                              <span
                                aria-hidden="true"
                                className="h-2 w-2 rounded-full shrink-0"
                                style={{ backgroundColor: brandAccent }}
                              />
                              <LtrNumber className="truncate">@{item.businessName}</LtrNumber>
                            </div>
                          </div>
                        </div>

                        {description && (
                          <p className="text-sm line-clamp-2 leading-relaxed text-(--text-secondary)">
                            {description}
                          </p>
                        )}

                        {phoneNumber && (
                          <div className="flex items-center gap-1.5 text-xs font-medium text-(--text-muted)">
                            <Phone size={13} className="text-(--sky-soft) shrink-0" />
                            <LtrNumber>{phoneNumber}</LtrNumber>
                          </div>
                        )}
                      </div>

                      <div className="mt-auto flex min-h-[44px] items-center justify-between rounded-xl border border-white/10 bg-white/4 px-4 text-sm font-semibold text-white transition-colors group-hover:border-(--mot7km-glow)/45 group-hover:bg-(--brand-ocean)/20 group-hover:text-(--sky-soft)">
                        <span className="inline-flex items-center gap-2">
                          <UtensilsCrossed size={15} />
                          <span>{t('viewMenu')}</span>
                        </span>
                        <ArrowIcon size={16} />
                      </div>
                    </div>
                  </SpotlightCard>
                </Link>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {apiData && apiData.totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
              disabled={!apiData.hasPreviousPage || pageNumber <= 1}
              className="min-h-[44px] rounded-xl btn-secondary px-5 text-sm font-semibold disabled:opacity-40 cursor-pointer"
            >
              {t('previousPage')}
            </button>
            <span className="px-2 text-sm font-semibold text-(--text-secondary) tabular-nums">
              {t('pageOf', { current: apiData.pageNumber, total: apiData.totalPages })}
            </span>
            <button
              type="button"
              onClick={() => setPageNumber((p) => Math.min(apiData.totalPages, p + 1))}
              disabled={!apiData.hasNextPage || pageNumber >= apiData.totalPages}
              className="min-h-[44px] rounded-xl btn-secondary px-5 text-sm font-semibold disabled:opacity-40 cursor-pointer"
            >
              {t('nextPage')}
            </button>
          </div>
        )}

        {/* Link to full interactive simulator on mot7km.store/demo */}
        <div className="mt-10 flex justify-center">
          <a
            href={`${MOT7KM_BRAND.domain}/demo`}
            className="inline-flex items-center gap-2 min-h-[46px] px-6 rounded-xl btn-secondary text-sm font-semibold"
          >
            <span>
              {isRTL
                ? 'صمّم معاينة فورية باسم مطعمك على mot7km.store/demo'
                : 'Try the Live Brand Simulator on mot7km.store/demo'}
            </span>
            <ArrowUpRight size={15} className="text-(--mot7km-glow)" aria-hidden="true" />
          </a>
        </div>
      </div>

      <ScrollHorizonDivider />
    </section>
  );
}
