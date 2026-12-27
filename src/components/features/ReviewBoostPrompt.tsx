'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Star, X } from 'lucide-react';
import { useLocale } from 'next-intl';
import { useStore } from '@/store/storeHooks';
import { useCartSummary } from '@/store/hooks';

const ReviewBoostModal = dynamic(
  () => import('./ReviewBoostModal').then((m) => m.ReviewBoostModal),
  { ssr: false }
);

const REVIEW_PROMPT_DELAY_MS = 45_000;

export function ReviewBoostPrompt() {
  const locale = useLocale();
  const isRTL = locale === 'ar';
  const { tenantId, businessName, brandingFooter } = useStore();
  const { itemCount } = useCartSummary();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showNudgeToast, setShowNudgeToast] = useState(false);

  const tenantKey = tenantId || businessName;

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let timerId: ReturnType<typeof setTimeout> | null = null;

    const handleOpenEvent = () => {
      setShowNudgeToast(false);
      setIsModalOpen(true);
    };

    const handleOrderSent = () => {
      if (!tenantKey) return;
      const sessionKey = `mot7km_review_prompted_${tenantKey}`;
      try {
        if (window.sessionStorage.getItem(sessionKey)) return;
        window.sessionStorage.setItem(sessionKey, '1');
      } catch {
        // Proceed
      }

      if (timerId) clearTimeout(timerId);
      timerId = setTimeout(() => {
        setShowNudgeToast(true);
      }, REVIEW_PROMPT_DELAY_MS);
    };

    window.addEventListener('mot7km:open-review-boost', handleOpenEvent);
    window.addEventListener('mot7km:whatsapp-order-sent', handleOrderSent);

    return () => {
      window.removeEventListener('mot7km:open-review-boost', handleOpenEvent);
      window.removeEventListener('mot7km:whatsapp-order-sent', handleOrderSent);
      if (timerId) clearTimeout(timerId);
    };
  }, [tenantKey]);

  const hasPromoBanner = brandingFooter?.mode === 'promo_banner';
  const hasCartBar = itemCount > 0;
  const bottomClass =
    hasPromoBanner && hasCartBar
      ? 'bottom-29'
      : hasCartBar
        ? 'bottom-18.5'
        : hasPromoBanner
          ? 'bottom-14'
          : 'bottom-4';

  return (
    <>
      {showNudgeToast && !isModalOpen && (
        <div className={`fixed ${bottomClass} inset-e-4 z-40 max-w-xs sm:max-w-sm animate-fade-in-up`}>
          <div className="flex items-center gap-3 rounded-2xl border border-(--color-border) bg-(--color-surface)/95 backdrop-blur-xl p-3.5 shadow-2xl">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
              <Star size={18} className="fill-amber-400 text-amber-400" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-(--color-text-primary)">
                {isRTL ? 'كيف كانت تجربتك معنا؟' : 'How was your experience?'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setShowNudgeToast(false);
                  setIsModalOpen(true);
                }}
                className="focus-ring mt-1 inline-flex items-center gap-1 rounded text-xs font-extrabold text-(--color-primary) hover:underline cursor-pointer"
              >
                <Star size={12} className="fill-current" />
                <span>{isRTL ? 'قيّم تجربتك الآن' : 'Rate us now'}</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowNudgeToast(false)}
              aria-label={isRTL ? 'إغلاق' : 'Dismiss'}
              className="p-1 text-(--color-text-muted) hover:text-(--color-text-primary) cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {isModalOpen && (
        <ReviewBoostModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </>
  );
}
