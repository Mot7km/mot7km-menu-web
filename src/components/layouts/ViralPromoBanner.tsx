'use client';

import { memo } from 'react';
import { Sparkles, ArrowUpRight, ArrowUpLeft } from 'lucide-react';
import { useLocale } from 'next-intl';
import { useStore } from '@/store/storeHooks';
import { LANDING_SITE_URL } from '@/lib/constants';
import { trackReferralClick } from '@/lib/analytics';

export function buildReferralUrl(
  referralUrl: string | null | undefined,
  slug: string
): string {
  if (referralUrl && referralUrl.trim()) {
    return referralUrl.trim();
  }
  const base = LANDING_SITE_URL.replace(/\/+$/, '');
  const qs = new URLSearchParams();
  if (slug) qs.set('ref', slug);
  qs.set('utm_source', 'qr_footer');
  return `${base}/?${qs.toString()}`;
}

export const ViralPromoBanner = memo(function ViralPromoBanner() {
  const locale = useLocale();
  const isRTL = locale === 'ar';
  const { brandingFooter, tenantId, businessName } = useStore();

  if (brandingFooter?.mode !== 'promo_banner') {
    return null;
  }

  const targetUrl = buildReferralUrl(brandingFooter.referralUrl, businessName || tenantId);
  const ArrowIcon = isRTL ? ArrowUpLeft : ArrowUpRight;

  const handleClick = () => {
    trackReferralClick({
      tenantId,
      businessName,
      slug: businessName,
      mode: 'promo_banner',
      referralUrl: targetUrl,
    });
  };

  return (
    <div
      className="fixed bottom-0 inset-x-0 z-40 min-h-11.5 border-t border-(--color-border) bg-(--color-surface)/95 backdrop-blur-xl shadow-[0_-4px_20px_rgba(0,0,0,0.08)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      role="complementary"
      aria-label={isRTL ? 'منيو رقمي بواسطة متحكم' : 'Digital menu by Mot7km'}
    >
      <a
        href={targetUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        className="focus-ring mx-auto flex min-h-11.5 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6 text-xs"
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-(--color-primary-50) text-(--color-primary)">
            <Sparkles size={13} />
          </span>
          <p className="truncate text-xs font-medium text-(--color-text-secondary)">
            {brandingFooter.text ? (
              brandingFooter.text
            ) : isRTL ? (
              <>
                منيو رقمي بواسطة <strong className="font-extrabold text-(--color-text-primary)">متحكم</strong> · اعمل المنيو الخاص بك مجاناً
              </>
            ) : (
              <>
                Digital menu by <strong className="font-extrabold text-(--color-text-primary)">Mot7km</strong> · Create yours free
              </>
            )}
          </p>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-(--color-primary) px-3.5 py-1.5 text-xs font-bold text-(--color-on-primary) shadow-xs">
          <span>{brandingFooter.ctaText || (isRTL ? 'جرّب الآن' : 'Try Now')}</span>
          <ArrowIcon size={12} />
        </span>
      </a>
    </div>
  );
});
