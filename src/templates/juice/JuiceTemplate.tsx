'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { CupSoda, Flame, Minus, Plus, SlidersHorizontal } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { formatCurrencyPrice, parseNumericPrice } from '@/data/menu';
import { ProductSectionSkeleton } from '@/components/skeletons';
import type { TemplateViewProps } from '@/templates/types';
import { TemplateEmptyState } from '@/templates/shared/TemplateEmptyState';
import { TemplateStickyControls } from '@/templates/shared/TemplateStickyControls';
import {
  getDiscountPercent,
  getEffectiveVariants,
  groupProductsByCategory,
  hasExtraCustomizationsBeyondSize,
} from '@/templates/shared/templateHelpers';
import { useTemplateCart } from '@/templates/shared/useTemplateCart';

export function JuiceTemplate({
  categories,
  filteredProducts,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  loading,
  currencyLabel,
  onOpenProduct,
  onQuickCustomize,
}: TemplateViewProps) {
  const t = useTranslations();
  const locale = useLocale();
  const {
    getProductQty,
    getVariantQty,
    addSimpleProduct,
    addVariantProduct,
    decrementSimpleProduct,
    decrementVariantProduct,
  } = useTemplateCart();
  const [selectedVariantByProduct, setSelectedVariantByProduct] = useState<
    Record<string, string>
  >({});
  const sizeKey = t('templates.sizeLabel');

  const groups = useMemo(
    () => groupProductsByCategory(filteredProducts, t('productPage.noCategory')),
    [filteredProducts, t]
  );

  if (loading && !filteredProducts.length) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <ProductSectionSkeleton count={8} layout="grid" />
      </div>
    );
  }

  const showGroupHeaders = activeCategory === 'All' && groups.length > 1;

  const renderJuiceCard = (product: (typeof filteredProducts)[number]) => {
    const variants = getEffectiveVariants(product, locale).slice(0, 3);
    const selectedId =
      selectedVariantByProduct[product.id] ??
      variants.find((v) => v.isDefault)?.id ??
      variants[0]?.id;
    const activeVariant = variants.find((v) => v.id === selectedId) ?? variants[0];
    const displayPrice = activeVariant
      ? activeVariant.price
      : parseNumericPrice(product.price);
    const discount = getDiscountPercent(displayPrice, product.compareAtPrice);
    const qty = activeVariant
      ? getVariantQty(product.id, sizeKey, activeVariant.displayLabel)
      : getProductQty(product.id);
    const hasCustomizations = Boolean(product.customizationOptions?.length);
    const needsCustomizeModal = activeVariant
      ? hasExtraCustomizationsBeyondSize(product)
      : hasCustomizations;
    const unavailable = product.isAvailable === false;

    const handleAdd = () => {
      if (needsCustomizeModal) {
        onQuickCustomize(product, activeVariant?.id);
      } else if (activeVariant) {
        addVariantProduct(product, sizeKey, activeVariant);
      } else {
        addSimpleProduct(product);
      }
    };

    const handleDecrement = () => {
      if (activeVariant) {
        decrementVariantProduct(product.id, sizeKey, activeVariant.displayLabel);
      } else {
        decrementSimpleProduct(product.id);
      }
    };

    return (
      <article
        key={product.id}
        className={`group flex flex-col overflow-hidden rounded-3xl border border-(--color-border) bg-(--color-surface) shadow-xs transition-all duration-200 hover:border-(--color-primary)/50 hover:shadow-md ${
          unavailable ? 'opacity-60' : ''
        }`}
      >
        {/* Balanced Square/Fresh Aspect Ratio (Zero harsh side-cropping on smoothie bowls!) */}
        <button
          type="button"
          onClick={() => onOpenProduct(product.id)}
          className="relative aspect-[4/4.1] sm:aspect-square w-full overflow-hidden bg-(--color-surface-subtle) cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--color-primary)"
        >
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 349px) 92vw, (max-width: 767px) 46vw, (max-width: 1023px) 31vw, 265px"
              className="object-cover transition-transform duration-300 md:group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-(--color-text-muted)">
              <CupSoda className="h-10 w-10" aria-hidden="true" />
            </div>
          )}

          {/* Top-Start Dietary / Discount Pills */}
          <div className="absolute top-2.5 inset-s-2.5 flex flex-wrap items-center gap-1 max-w-[75%]">
            {discount !== null && (
              <span className="rounded-full bg-(--color-danger) px-2.5 py-0.5 text-[11px] font-extrabold text-white shadow-sm">
                -{discount}%
              </span>
            )}
            {product.dietaryTags?.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-(--color-surface)/94 px-2.5 py-0.5 text-[11px] font-bold text-(--color-text-primary) backdrop-blur-sm shadow-xs truncate"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Bottom-Start Calories Pill (Core Juice & Healthy Feature!) */}
          {product.calories ? (
            <span className="absolute bottom-2.5 inset-s-2.5 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-md tabular-nums">
              <Flame className="h-3 w-3 text-amber-400 shrink-0" aria-hidden="true" />
              <span>{t('templates.calories', { count: product.calories })}</span>
            </span>
          ) : null}
        </button>

        <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
          <button
            type="button"
            onClick={() => onOpenProduct(product.id)}
            className="text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded"
          >
            <h3 className="text-sm sm:text-base font-extrabold text-(--color-text-primary) line-clamp-2 leading-snug">
              {product.name}
            </h3>
            {product.description && (
              <p className="mt-1 text-xs text-(--color-text-secondary) line-clamp-2 leading-relaxed">
                {product.description}
              </p>
            )}
          </button>

          <div className="space-y-2">
            {variants.length > 0 && (
              <div
                className="grid gap-1 rounded-xl border border-(--color-border) bg-(--color-surface-subtle) p-1"
                style={{
                  gridTemplateColumns: `repeat(${variants.length}, minmax(0, 1fr))`,
                }}
              >
                {variants.map((variant) => {
                  const active = activeVariant?.id === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setSelectedVariantByProduct((prev) => ({
                          ...prev,
                          [product.id]: variant.id,
                        }))
                      }
                      className={`min-h-10 rounded-lg px-1.5 text-xs font-bold transition-colors cursor-pointer truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) ${
                        active
                          ? 'bg-(--color-primary) text-(--color-on-primary) shadow-xs'
                          : 'text-(--color-text-secondary) hover:text-(--color-text-primary)'
                      }`}
                    >
                      {variant.displayLabel}
                    </button>
                  );
                })}
              </div>
            )}

            {unavailable ? (
              <div className="flex min-h-11 items-center justify-center rounded-xl bg-(--color-surface-subtle) px-3 text-xs font-bold text-(--color-text-secondary)">
                {t('templates.unavailable')}
              </div>
            ) : qty > 0 && !needsCustomizeModal ? (
              <div className="flex min-h-11 w-full items-center justify-between rounded-xl bg-(--color-primary) text-(--color-on-primary) shadow-xs">
                <button
                  type="button"
                  aria-label={t('cart.decreaseQuantity')}
                  onClick={handleDecrement}
                  className="flex min-h-11 min-w-11 items-center justify-center rounded-s-xl hover:opacity-85 cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="text-xs font-extrabold tabular-nums truncate px-1">
                  {qty} ×{' '}
                  {displayPrice > 0
                    ? formatCurrencyPrice(displayPrice, currencyLabel)
                    : ''}
                </span>
                <button
                  type="button"
                  aria-label={t('cart.increaseQuantity')}
                  onClick={handleAdd}
                  className="flex min-h-11 min-w-11 items-center justify-center rounded-e-xl hover:opacity-85 cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleAdd}
                className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl bg-(--color-primary) px-3.5 text-xs sm:text-sm font-extrabold text-(--color-on-primary) shadow-xs transition-opacity hover:opacity-92 cursor-pointer active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) focus-visible:ring-offset-2"
              >
                <span className="inline-flex items-center gap-1.5">
                  {needsCustomizeModal && (
                    <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {qty > 0
                      ? t('templates.inCart', { count: qty })
                      : needsCustomizeModal
                        ? t('templates.customizeAdd')
                        : t('templates.add')}
                  </span>
                </span>
                <span className="tabular-nums whitespace-nowrap">
                  {displayPrice > 0
                    ? formatCurrencyPrice(displayPrice, currencyLabel)
                    : t('productPage.noPrice')}
                </span>
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <section id="menu-products" className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 space-y-5">
      <TemplateStickyControls
        categories={categories}
        activeCategory={activeCategory}
        onSelectCategory={onSelectCategory}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
      />

      {filteredProducts.length === 0 ? (
        <TemplateEmptyState />
      ) : showGroupHeaders ? (
        <div className="space-y-6">
          {groups.map(({ category, items }) => (
            <div key={category} className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2
                  className="accent-line text-base sm:text-lg font-extrabold text-(--color-text-primary)"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {category}
                </h2>
                <span className="text-xs font-semibold text-(--color-text-secondary) tabular-nums">
                  {t('templates.itemsCount', { count: items.length })}
                </span>
              </div>
              <div className="grid grid-cols-1 min-[350px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
                {items.map(renderJuiceCard)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 min-[350px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {filteredProducts.map(renderJuiceCard)}
        </div>
      )}
    </section>
  );
}
