'use client';

import { useState, useRef, useEffect, memo } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { Star, ShoppingBag, Check, SlidersHorizontal, Sparkles, UtensilsCrossed } from 'lucide-react';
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

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export const GridProductCard = memo(function GridProductCard({
  product,
  priority: eagerLoad = false,
}: ProductCardProps) {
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
  const hasOptions = Boolean(product.customizationOptions && product.customizationOptions.length > 0);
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
    timeoutRef.current = setTimeout(() => {
      setJustAdded(false);
    }, 1400);
  };

  const hasValidDescription = Boolean(
    product.description &&
    product.description.trim() !== '.' &&
    product.description.trim().length > 1
  );

  return (
    <>
      <article
        className={`group relative flex flex-col w-full h-full
          bg-(--color-surface) rounded-2xl sm:rounded-3xl
          border border-(--color-border)/80 dark:border-white/8
          hover:border-(--color-primary)/50 dark:hover:border-(--color-primary)/60
          shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)]
          hover:shadow-[0_20px_40px_-12px_rgba(0,0,0,0.12),0_0_0_1px_color-mix(in_srgb,var(--color-primary)_18%,transparent)]
          dark:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.35)]
          dark:hover:shadow-[0_20px_40px_-12px_rgba(0,0,0,0.6),0_0_0_1px_color-mix(in_srgb,var(--color-primary)_26%,transparent)]
          hover:-translate-y-1.5
          transition-[transform,box-shadow] duration-300 ease-out
          overflow-hidden cursor-pointer ${!isAvailable ? 'opacity-75' : ''}`}
      >
        {/* ── Top edge ambient glow line on hover ── */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ background: 'var(--gradient-primary)' }}
        />

        {/* ── Stretched Link covering the entire card ── */}
        <Link
          href={href}
          onClick={(e) => {
            if (previewMode && onOpenProduct) {
              e.preventDefault();
              onOpenProduct(product.id);
            }
          }}
          className="absolute inset-0 z-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded-2xl sm:rounded-3xl"
          style={{ touchAction: 'manipulation' }}
          aria-label={product.name}
        />

        {/* ── 1. Hero Image Container with Floating Badges ── */}
        <div
          className="relative w-full aspect-[4/3.4] sm:aspect-square overflow-hidden bg-(--color-surface-subtle) shrink-0 pointer-events-none"
        >
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              fetchPriority={eagerLoad ? 'high' : undefined}
              loading={eagerLoad ? 'eager' : 'lazy'}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover md:group-hover:scale-105 transition-transform duration-300 ease-out"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-(--color-surface-subtle) to-(--color-border)/20">
              <UtensilsCrossed className="w-10 h-10 text-(--color-text-muted)/40" />
            </div>
          )}

          {/* Cinematic gradient overlay at base of image */}
          <div className="absolute inset-0 bg-linear-to-t from-black/55 via-black/10 to-black/20 opacity-60 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none" />

          {/* ── Overlaid Badge: Top Start (Unavailable, Featured or Category) ── */}
          <div className="absolute top-2.5 inset-s-2.5 z-10 flex items-center gap-1.5 pointer-events-none max-w-[65%]">
            {!isAvailable ? (
              <span className="inline-flex items-center px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-bold bg-rose-600/90 text-white shadow-md backdrop-blur-md">
                {isRTL ? 'غير متاح' : 'Unavailable'}
              </span>
            ) : discount !== null ? (
              <span className="inline-flex items-center px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-bold bg-(--color-danger) text-white shadow-md">
                {t('templates.saleOff', { percent: discount })}
              </span>
            ) : product.featured ? (
              <span
                className="inline-flex items-center gap-1 px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-bold tracking-wide uppercase text-white shadow-md backdrop-blur-md"
                style={{ background: 'var(--gradient-primary)' }}
              >
                <Sparkles size={11} className="fill-white shrink-0" />
                <span className="truncate">{t('home.bestSeller') || 'Special'}</span>
              </span>
            ) : product.category ? (
              <span className="inline-flex items-center px-2.5 py-0.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold tracking-wider uppercase backdrop-blur-md bg-black/45 text-white/95 border border-white/20 shadow-sm truncate">
                {product.category}
              </span>
            ) : null}
          </div>

          {/* ── Overlaid Badge: Top End (Star Rating) ── */}
          {hasRating && (
            <div className="absolute top-2.5 inset-e-2.5 z-10 pointer-events-none">
              <div
                className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-bold backdrop-blur-md bg-black/45 text-white border border-white/20 shadow-sm"
                aria-label={t('productCard.ratingOutOfFive', { rating: product.rating })}
              >
                <Star size={11} className="text-amber-400 fill-amber-400 shrink-0" />
                <span>{product.rating}</span>
                {reviewCount > 0 && (
                  <span className="text-[9px] text-white/70 font-normal hidden sm:inline">
                    ({reviewCount})
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ── 2. Content Zone ── */}
        <div className="flex flex-col flex-1 p-3 sm:p-4 justify-between gap-2 pointer-events-none">
          <div className="flex flex-col gap-1 sm:gap-1.5">
            {product.featured && product.category && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[9px] sm:text-[10px] font-semibold tracking-wide uppercase bg-(--color-primary)/10 text-(--color-primary) border border-(--color-primary)/15 w-fit truncate max-w-30">
                {product.category}
              </span>
            )}

            <h3
              className="font-bold text-xs sm:text-sm md:text-[1.05rem] leading-snug text-(--color-text-primary) group-hover:text-(--color-primary) transition-colors duration-200 line-clamp-1 sm:line-clamp-2"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {product.name}
            </h3>

            {hasValidDescription && (
              <p className="text-[11px] sm:text-xs text-(--color-text-secondary) line-clamp-2 leading-relaxed font-normal mt-0.5">
                {product.description}
              </p>
            )}
          </div>

          {/* ── 3. Footer Bar: Price & Action Trigger ── */}
          <div className="mt-auto pt-2.5 sm:pt-3 flex items-center justify-between border-t border-(--color-border)/60 dark:border-white/6 gap-2">
            <div className="flex flex-col min-w-0">
              <span className="font-extrabold text-sm sm:text-base md:text-lg tabular-nums text-(--color-text-primary) tracking-tight truncate">
                {product.price}
              </span>
              {discount !== null && product.compareAtPrice && (
                <span className="text-[11px] line-through tabular-nums text-(--color-text-muted) truncate">
                  {formatCurrencyPrice(product.compareAtPrice, currencyLabel)}
                </span>
              )}
            </div>

            {isAvailable && (
              <div className="relative z-10 shrink-0 pointer-events-auto">
                {hasOptions ? (
                  <button
                    type="button"
                    onClick={handleQuickAdd}
                    className="focus-ring inline-flex items-center justify-center gap-1.5
                      w-11 h-11 sm:w-auto min-h-11 px-0 sm:px-3.5 py-1.5 rounded-full
                      text-xs sm:text-sm font-bold
                      bg-(--color-primary)/10 text-(--color-primary)
                      border border-(--color-primary)/25
                      hover:bg-(--color-primary) hover:text-(--color-on-primary) hover:border-(--color-primary)
                      hover:shadow-[0_4px_16px_rgba(0,0,0,0.15)]
                      active:scale-95 transition-[background-color,color,transform,box-shadow] duration-200 ease-out
                      cursor-pointer shadow-sm"
                    aria-label={t('productCard.customizeSpecific', { name: product.name })}
                    title={t('productCard.customize')}
                  >
                    <SlidersHorizontal size={15} className="sm:w-4 sm:h-4 shrink-0" />
                    <span className="hidden sm:inline">+ {t('productCard.addToCart')}</span>
                  </button>
                ) : (
                  <button
                    onClick={handleQuickAdd}
                    type="button"
                    className={`focus-ring inline-flex items-center justify-center gap-1.5
                      w-11 h-11 sm:w-auto min-h-11 px-0 sm:px-3.5 py-1.5 rounded-full
                      text-xs sm:text-sm font-bold
                      transition-[background-color,color,transform,box-shadow] duration-200 ease-out cursor-pointer active:scale-95 shadow-sm
                      ${
                        justAdded
                          ? 'bg-emerald-700 text-white border border-emerald-700 scale-105 shadow-md'
                          : 'bg-(--color-primary) text-(--color-on-primary) hover:brightness-105 hover:shadow-[0_6px_20px_rgba(0,0,0,0.18)]'
                      }`}
                    aria-label={t('productCard.addToCartSpecific', { name: product.name })}
                    title={t('productCard.addToCart')}
                  >
                    {justAdded ? (
                      <>
                        <Check size={16} className="animate-scale-in shrink-0" strokeWidth={2.5} />
                        <span className="hidden sm:inline">{t('productCard.added')}</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag size={15} className="shrink-0" />
                        <span className="hidden sm:inline">+ {t('productCard.addToCart')}</span>
                      </>
                    )}
                  </button>
                )}
              </div>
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
