'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { Coffee, Eye, EyeOff, Flame, Minus, Snowflake } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { formatCurrencyPrice, parseNumericPrice } from '@/data/menu';
import { ProductSectionSkeleton } from '@/components/skeletons';
import type { TemplateViewProps } from '@/templates/types';
import { TemplateEmptyState } from '@/templates/shared/TemplateEmptyState';
import { TemplateQuantityControl } from '@/templates/shared/TemplateQuantityControl';
import { TemplateStickyControls } from '@/templates/shared/TemplateStickyControls';
import {
  getDiscountPercent,
  getEffectiveVariants,
  groupProductsByCategory,
  hasExtraCustomizationsBeyondSize,
  inferTempBucket,
} from '@/templates/shared/templateHelpers';
import { useTemplateCart } from '@/templates/shared/useTemplateCart';

type TempFilter = 'all' | 'hot' | 'iced' | 'desserts';

export function CafeTemplate({
  categories,
  allProducts,
  filteredProducts,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  loading,
  currencyLabel,
  options,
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
  const [tempFilter, setTempFilter] = useState<TempFilter>('all');
  const [showImagesOverride, setShowImagesOverride] = useState<boolean | null>(null);
  const showImages =
    showImagesOverride !== null ? showImagesOverride : options.showImages !== false;
  const sizeKey = t('templates.sizeLabel');

  // Only show temperature mood pills that actually exist in the cafe's menu
  const availableBuckets = useMemo(() => {
    const set = new Set<string>();
    for (const p of allProducts) {
      set.add(inferTempBucket(p));
    }
    return set;
  }, [allProducts]);

  const tempFiltered = useMemo(() => {
    if (tempFilter === 'all') return filteredProducts;
    return filteredProducts.filter((p) => inferTempBucket(p) === tempFilter);
  }, [filteredProducts, tempFilter]);

  const groups = useMemo(
    () => groupProductsByCategory(tempFiltered, t('productPage.noCategory')),
    [tempFiltered, t]
  );

  const filterOptions = useMemo(() => {
    const list: Array<{ id: TempFilter; label: string }> = [
      { id: 'all', label: t('templates.all') },
    ];
    if (availableBuckets.has('hot')) list.push({ id: 'hot', label: t('templates.hot') });
    if (availableBuckets.has('iced')) list.push({ id: 'iced', label: t('templates.iced') });
    if (availableBuckets.has('desserts')) {
      list.push({ id: 'desserts', label: t('templates.desserts') });
    }
    return list;
  }, [availableBuckets, t]);

  if (loading && !filteredProducts.length) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        <ProductSectionSkeleton count={6} layout="horizontal" />
      </div>
    );
  }

  const imageToggleButton = (
    <button
      type="button"
      onClick={() => setShowImagesOverride(!showImages)}
      aria-label={showImages ? t('templates.hideImages') : t('templates.showImages')}
      title={showImages ? t('templates.hideImages') : t('templates.showImages')}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-(--color-border) bg-(--color-surface) px-3 text-xs font-bold text-(--color-text-secondary) hover:border-(--color-primary)/60 hover:text-(--color-text-primary) transition-colors cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
    >
      {showImages ? (
        <EyeOff className="h-3.5 w-3.5 text-(--color-primary)" aria-hidden="true" />
      ) : (
        <Eye className="h-3.5 w-3.5 text-(--color-primary)" aria-hidden="true" />
      )}
      <span className="hidden sm:inline">
        {showImages ? t('templates.hideImages') : t('templates.showImages')}
      </span>
    </button>
  );

  const tempMoodBar =
    filterOptions.length > 2 ? (
      <div className="flex items-center justify-between gap-2 pt-0.5">
        <div className="inline-flex items-center gap-1 rounded-xl border border-(--color-border) bg-(--color-surface-subtle) p-1 overflow-x-auto no-scrollbar max-w-full">
          {filterOptions.map((opt) => {
            const active = tempFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTempFilter(opt.id)}
                className={`inline-flex min-h-9 items-center gap-1 rounded-lg px-3 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) ${
                  active
                    ? 'bg-(--color-primary) text-(--color-on-primary) shadow-xs'
                    : 'text-(--color-text-secondary) hover:text-(--color-text-primary)'
                }`}
              >
                {opt.id === 'hot' && <Flame className="h-3 w-3 shrink-0" aria-hidden="true" />}
                {opt.id === 'iced' && (
                  <Snowflake className="h-3 w-3 shrink-0" aria-hidden="true" />
                )}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        <span className="hidden sm:inline text-[11px] font-semibold text-(--color-text-secondary) shrink-0">
          {t('templates.pricesIn', { currency: currencyLabel })}
        </span>
      </div>
    ) : null;

  const showGroupHeaders = activeCategory === 'All' && groups.length > 1;

  const renderCafeCard = (product: (typeof tempFiltered)[number]) => {
    const variants = getEffectiveVariants(product, locale).slice(0, 3);
    const qty = getProductQty(product.id);
    const numericPrice = parseNumericPrice(product.price);
    const discount = getDiscountPercent(numericPrice, product.compareAtPrice);
    const hasCustomizations = Boolean(product.customizationOptions?.length);
    const needsCustomizeModalForSize = hasExtraCustomizationsBeyondSize(product);
    const unavailable = product.isAvailable === false;

    return (
      <article
        key={product.id}
        className={`flex flex-col justify-between gap-3 rounded-2xl border border-(--color-border) bg-(--color-surface) p-3.5 shadow-xs transition-colors hover:border-(--color-primary)/50 ${
          unavailable ? 'opacity-55' : ''
        }`}
      >
        <div className="flex items-start gap-3">
          {showImages && (
            <button
              type="button"
              onClick={() => onOpenProduct(product.id)}
              className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-(--color-border)/60 bg-(--color-surface-subtle) cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
            >
              {product.image ? (
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-(--color-text-muted)">
                  <Coffee className="h-5 w-5" aria-hidden="true" />
                </div>
              )}

              {discount !== null && (
                <span
                  dir="ltr"
                  className="absolute top-1 inset-s-1 rounded-md bg-(--color-sale-bg) px-1.5 py-0.5 text-[10px] font-extrabold text-(--color-sale-text) shadow-sm"
                >
                  -{discount}%
                </span>
              )}
            </button>
          )}

          {/* Full width for title & description — NEVER squished by side price/button columns! */}
          <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
            <button
              type="button"
              onClick={() => onOpenProduct(product.id)}
              className="min-w-0 text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded-lg"
            >
              <h3 className="text-sm sm:text-base font-extrabold text-(--color-text-primary) leading-snug line-clamp-2">
                {product.name}
              </h3>
              {product.description && (
                <p className="mt-0.5 text-xs text-(--color-text-secondary) leading-relaxed line-clamp-2">
                  {product.description}
                </p>
              )}
              {product.calories ? (
                <span className="mt-1 inline-block text-[11px] font-medium text-(--color-text-muted) tabular-nums">
                  {t('templates.calories', { count: product.calories })}
                </span>
              ) : null}
            </button>

            {variants.length === 0 && (
              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-(--color-border)/45">
                <div className="flex items-baseline gap-1.5 min-w-0">
                  <span className="text-sm sm:text-base font-extrabold tabular-nums text-(--color-text-primary) whitespace-nowrap">
                    {numericPrice > 0
                      ? formatCurrencyPrice(numericPrice, currencyLabel)
                      : t('productPage.noPrice')}
                  </span>
                  {discount !== null && product.compareAtPrice && (
                    <span className="text-xs line-through tabular-nums text-(--color-text-muted) whitespace-nowrap">
                      {formatCurrencyPrice(product.compareAtPrice, currencyLabel)}
                    </span>
                  )}
                </div>

                <TemplateQuantityControl
                  productName={product.name}
                  qty={qty}
                  hasCustomizations={hasCustomizations}
                  unavailable={unavailable}
                  variant="primary"
                  pillLabel={hasCustomizations ? t('templates.customizeAdd') : undefined}
                  onAdd={() => addSimpleProduct(product)}
                  onDecrement={() => decrementSimpleProduct(product.id)}
                  onCustomize={() => onQuickCustomize(product)}
                />
              </div>
            )}
          </div>
        </div>

        {/* Dedicated Full-Width Responsive Size Bar (when S/M/L variants exist) */}
        {variants.length > 0 && (
          <div className="pt-2 border-t border-(--color-border)/50">
            {unavailable ? (
              <span className="text-xs font-semibold text-(--color-text-secondary)">
                {t('templates.unavailable')}
              </span>
            ) : (
              <div
                className="grid gap-2"
                style={{
                  gridTemplateColumns: `repeat(${variants.length}, minmax(0, 1fr))`,
                }}
              >
                {variants.map((variant) => {
                  const vQty = getVariantQty(product.id, sizeKey, variant.displayLabel);
                  return (
                    <div key={variant.id} className="relative">
                      <button
                        type="button"
                        onClick={() => {
                          if (needsCustomizeModalForSize) {
                            onQuickCustomize(product, variant.id);
                          } else {
                            addVariantProduct(product, sizeKey, variant);
                          }
                        }}
                        className={`flex h-10 w-full items-center justify-between gap-1 rounded-lg border px-2.5 text-xs transition-colors cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) ${
                          vQty > 0
                            ? 'border-transparent bg-(--color-primary) text-(--color-on-primary) shadow-xs'
                            : 'border-(--color-border) bg-(--color-surface-subtle) text-(--color-text-primary) hover:border-(--color-primary)'
                        }`}
                      >
                        <span
                          className={`font-extrabold truncate ${
                            vQty > 0 ? '' : 'text-(--color-primary)'
                          }`}
                        >
                          {variant.displayLabel}
                        </span>
                        <span className="font-bold tabular-nums whitespace-nowrap">
                          {formatCurrencyPrice(variant.price, currencyLabel)}
                        </span>
                      </button>

                      {vQty > 0 && !needsCustomizeModalForSize && (
                        <button
                          type="button"
                          aria-label={t('cart.decreaseQuantity')}
                          onClick={() =>
                            decrementVariantProduct(product.id, sizeKey, variant.displayLabel)
                          }
                          className="absolute -top-2 -inset-s-1 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-(--color-surface) border border-(--color-border-strong) text-(--color-text-primary) shadow-sm cursor-pointer hover:bg-(--color-sale-bg) hover:text-white"
                        >
                          <Minus className="h-2.5 w-2.5" aria-hidden="true" />
                        </button>
                      )}

                      {vQty > 0 && (
                        <span className="pointer-events-none absolute -top-2 -inset-e-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-(--color-text-primary) px-1 text-[10px] font-extrabold tabular-nums text-(--color-surface) shadow-xs">
                          {vQty}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </article>
    );
  };

  return (
    <section id="menu-products" className="mx-auto w-full max-w-5xl px-4 py-5 sm:px-6 space-y-5">
      <TemplateStickyControls
        categories={categories}
        activeCategory={activeCategory}
        onSelectCategory={onSelectCategory}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        trailingSlot={imageToggleButton}
        bottomSlot={tempMoodBar}
      />

      {tempFiltered.length === 0 ? (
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
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-4">
                {items.map(renderCafeCard)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-4">
          {tempFiltered.map(renderCafeCard)}
        </div>
      )}
    </section>
  );
}
