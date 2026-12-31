'use client';

import { useState, useRef, useEffect, memo } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { Star, ShoppingBag, Check, SlidersHorizontal, UtensilsCrossed } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { Product, formatCurrencyPrice, parseNumericPrice } from '@/data/menu';
import { useBusinessRoute } from '@/hooks/useLocale';
import { useAddToCart } from '@/store/hooks';
import { useStore } from '@/store/storeHooks';
import { useMenuActions } from '@/templates/shared/MenuActionsContext';
import { getDiscountPercent } from '@/templates/shared/templateHelpers';

const QuickCustomizeModal = dynamic(
  () => import('@/components/cart/QuickCustomizeModal').then((m) => m.QuickCustomizeModal),
  { ssr: false }
);

interface HorizontalProductCardProps {
  product: Product;
  priority?: boolean;
}

export const HorizontalProductCard = memo(function HorizontalProductCard({
  product,
  priority: eagerLoad = false,
}: HorizontalProductCardProps) {
  const t = useTranslations();
  const locale = useLocale();
  const isRTL = locale === 'ar';
  const { getPath } = useBusinessRoute();
  const href = getPath(product.id);
  const addToCart = useAddToCart();
  const { currencyLabel } = useStore();
  const { previewMode, onOpenProduct, onQuickCustomize } = useMenuActions();
  const [justAdded, setJustAdded] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const isAvailable = product.isAvailable !== false;
  const hasOptions = Boolean(
    product.customizationOptions && product.customizationOptions.length > 0
  );
  const reviewCount = product.reviews?.length || 0;
  const ratingNum = parseFloat(product.rating || '0');
  const hasRating = !isNaN(ratingNum) && ratingNum > 0;
  const numericPrice = parseNumericPrice(product.price);
  const discount = getDiscountPercent(numericPrice, product.compareAtPrice);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAvailable || justAdded) return;

    if (hasOptions) {
      if (onQuickCustomize) onQuickCustomize(product);
      else setShowCustomize(true);
      return;
    }

    addToCart(product, {}, 1);
    setJustAdded(true);

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <>
      <article
        className={`group relative flex flex-row items-stretch w-full h-full
          min-h-32 min-[400px]:min-h-35 sm:min-h-40 md:min-h-43.75
          bg-(--color-surface) rounded-2xl
          border border-(--color-border)
          hover:border-(--color-primary)/40
          p-2.5 min-[400px]:p-3 sm:p-4
          gap-2.5 min-[400px]:gap-3.5 sm:gap-4.5
          shadow-[0_2px_12px_-2px_rgba(0,0,0,0.04)]
          hover:shadow-[0_12px_28px_-6px_rgba(0,0,0,0.08)]
          hover:-translate-y-0.5
          transition-[transform,box-shadow] duration-300 ease-out
          overflow-hidden ${!isAvailable ? 'opacity-75' : ''}`}
      >
        {/* ── Full Card Clickable Overlay (keyboard accessible) ── */}
        <Link
          href={href}
          onClick={(e) => {
            if (previewMode && onOpenProduct) {
              e.preventDefault();
              onOpenProduct(product.id);
            }
          }}
          className="focus-ring absolute inset-0 z-0 rounded-2xl"
          style={{ touchAction: 'manipulation' }}
          aria-label={product.name}
        />

        {/* ── 1. Hero Left Image ── */}
        <div
          className="relative shrink-0 self-stretch flex items-center justify-center z-10 pointer-events-none
            w-24 min-[400px]:w-28 sm:w-36 md:w-40"
        >
          <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-(--color-surface-subtle)">
            {product.image ? (
              <Image
                src={product.image}
                alt={product.name}
                fill
                fetchPriority={eagerLoad ? 'high' : undefined}
                loading={eagerLoad ? 'eager' : 'lazy'}
                sizes="(max-width: 400px) 96px, (max-width: 640px) 112px, (max-width: 768px) 144px, 160px"
                className="object-cover md:group-hover:scale-105 transition-transform duration-300 ease-out"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <UtensilsCrossed className="w-8 h-8 text-(--color-text-muted)/40" />
              </div>
            )}
          </div>
        </div>

        {/* ── 2. Information Column ── */}
        <div className="flex flex-col justify-between flex-1 min-w-0 z-10 pointer-events-none">
          <div className="min-w-0">
            <h3
              className="font-bold text-sm sm:text-base md:text-lg leading-snug
                text-(--color-text-primary) group-hover:text-(--color-primary)
                transition-colors line-clamp-2 wrap-break-word"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {product.name}
            </h3>

            {product.description && (
              <p
                className="mt-0.5 sm:mt-1 text-xs sm:text-sm
                  text-(--color-text-secondary)
                  line-clamp-1 sm:line-clamp-2 leading-relaxed wrap-break-word"
              >
                {product.description}
              </p>
            )}

            {/* Meta Line: Category & Star Rating */}
            <div className="flex items-center gap-1.5 sm:gap-2 mt-1 sm:mt-1.5 flex-wrap">
              {!isAvailable && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/15 text-rose-600 dark:text-rose-400">
                  {isRTL ? 'غير متاح' : 'Unavailable'}
                </span>
              )}

              {product.category && (
                <span
                  className="inline-flex items-center px-1.5 sm:px-2 py-0.5 rounded-md
                    text-[10px] sm:text-[11px] font-semibold tracking-wide uppercase
                    bg-(--color-primary)/10 text-(--color-primary)
                    border border-(--color-primary)/15
                    truncate max-w-22.5 min-[400px]:max-w-30 sm:max-w-35"
                >
                  {product.category}
                </span>
              )}

              {hasRating && (
                <div
                  className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-(--color-text-secondary)"
                  aria-label={t('productCard.ratingOutOfFive', { rating: product.rating })}
                >
                  <Star size={12} className="text-amber-400 fill-amber-400 shrink-0" />
                  <span>{product.rating}</span>
                  {reviewCount > 0 && (
                    <span className="text-[10px] text-(--color-text-muted) font-normal">
                      ({reviewCount})
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ── 3. Footer Bar: Price & Action Pill Button ── */}
          <div
            className="mt-2 sm:mt-2.5 pt-1.5 sm:pt-2.5
              flex items-center justify-between gap-1.5 sm:gap-2
              border-t border-(--color-border)/50"
          >
            <div className="flex items-baseline gap-1.5 min-w-0">
              <span className="font-extrabold text-sm sm:text-base md:text-lg tabular-nums text-(--color-text-primary) truncate">
                {product.price}
              </span>
              {discount !== null && product.compareAtPrice && (
                <span className="text-xs line-through tabular-nums text-(--color-text-muted) truncate">
                  {formatCurrencyPrice(product.compareAtPrice, currencyLabel)}
                </span>
              )}
            </div>

            {isAvailable && (
              hasOptions ? (
                <button
                  type="button"
                  onClick={handleQuickAdd}
                  className="focus-ring pointer-events-auto shrink-0
                    min-h-11 min-w-11
                    px-3 sm:px-3.5 py-1.5 rounded-full
                    inline-flex items-center justify-center gap-1.5
                    text-xs sm:text-sm font-bold
                    bg-(--color-primary)/10 text-(--color-primary)
                    border border-(--color-primary)/25
                    hover:bg-(--color-primary) hover:text-(--color-on-primary)
                    hover:border-(--color-primary)
                    active:scale-95 transition-[background-color,color,transform] duration-200 ease-out
                    cursor-pointer shadow-sm"
                  aria-label={t('productCard.customizeSpecific', { name: product.name })}
                  title={t('productCard.customize')}
                >
                  <SlidersHorizontal size={14} />
                  <span className="hidden min-[400px]:inline">
                    + {t('productCard.addToCart')}
                  </span>
                </button>
              ) : (
                <button
                  onClick={handleQuickAdd}
                  type="button"
                  className={`focus-ring pointer-events-auto shrink-0
                    min-h-11 min-w-11
                    px-3 sm:px-3.5 py-1.5 rounded-full
                    inline-flex items-center justify-center gap-1.5
                    text-xs sm:text-sm font-bold
                    transition-[background-color,color,transform] duration-200 ease-out cursor-pointer active:scale-95 shadow-sm
                    ${
                      justAdded
                        ? 'bg-emerald-700 text-white border border-emerald-700 scale-105'
                        : 'bg-(--color-primary)/10 text-(--color-primary) border border-(--color-primary)/25 hover:bg-(--color-primary) hover:text-(--color-on-primary) hover:border-(--color-primary)'
                    }`}
                  aria-label={t('productCard.addToCartSpecific', { name: product.name })}
                  title={t('productCard.addToCart')}
                >
                  {justAdded ? (
                    <>
                      <Check size={14} className="animate-scale-in" strokeWidth={2.5} />
                      <span className="hidden min-[400px]:inline">
                        {t('productCard.added')}
                      </span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={14} />
                      <span className="hidden min-[400px]:inline">
                        + {t('productCard.addToCart')}
                      </span>
                    </>
                  )}
                </button>
              )
            )}
          </div>
        </div>
      </article>

      {showCustomize && (
        <QuickCustomizeModal
          product={product}
          isOpen={showCustomize}
          onClose={() => setShowCustomize(false)}
        />
      )}
    </>
  );
});
