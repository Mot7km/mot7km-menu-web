'use client';

import { memo } from 'react';
import Image from 'next/image';
import { Phone, MapPin, Mail, Clock } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { useStore } from '@/store/storeHooks';
import { SocialLinkButton } from '@/components/icons';
import { trackReferralClick } from '@/lib/analytics';
import { buildReferralUrl } from './ViralPromoBanner';

function formatTime(time24: string, locale = 'en'): string {
  if (!time24 || typeof time24 !== 'string') return '';
  const parts = time24.split(':').map(Number);
  if (parts.length < 2 || isNaN(parts[0]) || isNaN(parts[1])) return time24;
  const date = new Date();
  date.setHours(parts[0], parts[1], 0, 0);
  try {
    return new Intl.DateTimeFormat(locale, {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  } catch {
    return time24;
  }
}

export const Footer = memo(function Footer() {
  const t = useTranslations();
  const locale = useLocale();
  const isRTL = locale === 'ar';
  const currentYear = new Date().getFullYear();
  const {
    storeInfo,
    header,
    identity,
    displayBusinessName,
    brandingFooter,
    tenantId,
    businessName,
  } = useStore();

  const today = new Date().getDay();
  const todayHours = storeInfo.workingHours.find((wh) => wh.day === today) || null;
  const displayAddress = isRTL ? (storeInfo.addressAr || storeInfo.address) : storeInfo.address;
  const brandName = displayBusinessName || header?.businessName || identity?.businessName || storeInfo.name;
  const slogan = header?.slogan || identity?.slogan || t('header.tagline');
  const logoUrl = header?.logo || header?.logoUrl || identity?.logo;

  const footerMode = brandingFooter?.mode ?? 'minimal_footer';
  const isWhiteLabel = footerMode === 'none';
  const showMinimalFooter = footerMode === 'minimal_footer';
  const referralTargetUrl = buildReferralUrl(
    brandingFooter?.referralUrl,
    businessName || tenantId
  );

  const handleReferralClick = () => {
    trackReferralClick({
      tenantId,
      businessName,
      slug: businessName,
      mode: footerMode,
      referralUrl: referralTargetUrl,
    });
  };

  return (
    <footer
      className="relative overflow-hidden border-t border-(--color-border) bg-(--color-surface)"
    >
      {/* Gradient top accent line with shimmer */}
      <div className="absolute top-0 inset-x-0 h-0.5 overflow-hidden" style={{ background: 'var(--gradient-primary)' }}>
        <div
          className="absolute top-0 left-0 w-1/3 h-full
            bg-linear-to-r from-transparent via-(--color-text-on-primary)/40 to-transparent"
          style={{ animation: 'shimmerLine 4s ease-in-out infinite' }}
        />
      </div>

      {/* Decorative glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-(--color-primary)/5 blur-[60px] rounded-full pointer-events-none" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {/* Grid layout (matches actual 3 rendered columns) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12 mb-8">
          {/* Column 1: Brand */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-(--color-border-strong) bg-(--color-surface) shadow-md">
                {logoUrl ? (
                  <Image
                    src={logoUrl}
                    alt={brandName}
                    width={40}
                    height={40}
                    unoptimized={logoUrl.startsWith('data:')}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-sm font-bold text-(--color-primary)">{brandName.slice(0, 1)}</span>
                )}
              </div>
              <span
                className="text-xl font-extrabold tracking-tight text-(--color-text-primary)"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {brandName}
              </span>
            </div>
            <p className="text-sm text-(--color-text-secondary) leading-relaxed max-w-62.5">
              {slogan}
            </p>
          </div>

          {/* Column 3: Contact Info */}
          {(storeInfo.phone || displayAddress || storeInfo.email) && (
            <div className="flex flex-col gap-3">
              <h4 className="font-bold text-sm text-(--color-text-primary) uppercase tracking-wider">
                {t('storeInfo.phone')}
              </h4>
              <div className="flex flex-col gap-2.5">
                {storeInfo.phone && (
                  <a
                    href={`tel:${storeInfo.phone}`}
                    className="inline-flex items-center gap-2 text-sm text-(--color-text-secondary)
                      hover:text-(--color-primary)"
                  >
                    <Phone size={14} className="text-(--color-primary) shrink-0" />
                    <span dir="ltr">{storeInfo.phone}</span>
                  </a>
                )}
                {displayAddress && (
                  <div className="inline-flex items-start gap-2 text-sm text-(--color-text-secondary)">
                    <MapPin size={14} className="text-(--color-secondary) shrink-0 mt-0.5" />
                    <span>{displayAddress}</span>
                  </div>
                )}
                {storeInfo.email && (
                  <a
                    href={`mailto:${storeInfo.email}`}
                    className="inline-flex items-center gap-2 text-sm text-(--color-text-secondary)
                      hover:text-(--color-primary)"
                  >
                    <Mail size={14} className="text-(--color-accent) shrink-0" />
                    <span>{storeInfo.email}</span>
                  </a>
                )}
                {todayHours && (
                  <div className="inline-flex items-center gap-2 text-sm text-(--color-text-secondary)">
                    <Clock size={14} className="text-(--color-warning) shrink-0" />
                    <span className="tabular-nums">{formatTime(todayHours.open, locale)} – {formatTime(todayHours.close, locale)}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Column 4: Social */}
          {storeInfo.socials && storeInfo.socials.length > 0 && (
            <div className="flex flex-col gap-3">
              <h4 className="font-bold text-sm text-(--color-text-primary)">
                {t('header.socials')}
              </h4>
              <div className="flex items-center gap-2">
                {storeInfo.socials.map((social) => (
                  <SocialLinkButton
                    key={social.platform}
                    platform={social.platform}
                    url={social.url}
                    size={40}
                    iconSize={16}
                    className="rounded-xl!"
                    defaultBg="var(--color-surface)"
                    defaultColor="var(--color-text-secondary)"
                    defaultBorder="1px solid var(--color-border)"
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom divider + copyright */}
        <div className="section-divider-premium w-full mb-6" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-(--color-text-secondary)">
            {isWhiteLabel
              ? `© ${currentYear} ${brandName}`
              : footerMode === 'promo_banner'
                ? `© ${currentYear} ${brandName}`
                : t('footer.copyrightText', {
                    year: currentYear,
                    brand: brandName,
                    provider: 'Mot7km',
                  })}
          </p>

          {showMinimalFooter && (
            <a
              href={referralTargetUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleReferralClick}
              className="group inline-flex items-center gap-1.5 text-xs text-(--color-text-secondary) px-2.5 py-1 rounded-full border border-transparent hover:border-(--color-border) hover:bg-(--color-surface)/40 transition-opacity duration-200 cursor-pointer"
            >
              <span>{isRTL ? 'مدعوم من' : 'Powered by'}</span>
              <span className="font-bold text-(--color-primary)">Mot7km</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-[transform,opacity] duration-200"
              >
                <path d="M7 17L17 7" />
                <path d="M7 7h10v10" />
              </svg>
            </a>
          )}
        </div>
      </div>
    </footer>
  );
});
