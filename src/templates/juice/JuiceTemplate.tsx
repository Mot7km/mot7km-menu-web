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
        className={`group flex flex-col overflow-hidden rounded-2xl border border-(--color-border) bg-(--color-surface) shadow-xs transition-all duration-200 hover:border-(--color-primary)/50 hover:shadow-md ${
          unavailable ? 'opacity-60' : ''
        }`}
      >
        <button
          type="button"
          onClick={() => onOpenProduct(product.id)}
          className="relative aspect-[4/3.6] sm:aspect-square w-full overflow-hidden bg-(--color-surface-subtle) cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--color-primary)"
        >
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 339px) 92vw, (max-width: 767px) 46vw, (max-width: 1023px) 31vw, 265px"
              className="object-cover transition-transform duration-300 md:group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-(--color-text-muted)">
              <CupSoda className="h-10 w-10" aria-hidden="true" />
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/45 via-transparent to-black/15" />

          {/* Top-Start Discount / Dietary Pills */}
          <div className="absolute top-2 inset-s-2 flex flex-wrap items-center gap-1 max-w-[78%]">
            {discount !== null && (
              <span
                dir="ltr"
                className="rounded-md bg-(--color-sale-bg) px-2 py-0.5 text-[11px] font-extrabold text-(--color-sale-text) shadow-sm"
              >
                -{discount}%
              </span>
            )}
            {product.dietaryTags?.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-black/62 px-2 py-0.5 text-[10.5px] font-bold text-white backdrop-blur-md truncate"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Bottom-Start Calories Pill */}
          {product.calories ? (
            <span className="absolute bottom-2 inset-s-2 inline-flex items-center gap-1 rounded-md bg-black/68 px-2 py-0.5 text-[11px] font-bold text-white backdrop-blur-md tabular-nums">
              <Flame className="h-3 w-3 text-amber-400 shrink-0" aria-hidden="true" />
              <span>{t('templates.calories', { count: product.calories })}</span>
            </span>
          ) : null}
        </button>

        {/* Clean Uniform Card Body — Dedicated Price Row ABOVE CTA (Never wraps button text!) */}
        <div className="flex flex-1 flex-col justify-between gap-2.5 p-3">
          <button
            type="button"
            onClick={() => onOpenProduct(product.id)}
            className="text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded"
          >
            <h3 className="text-sm font-extrabold text-(--color-text-primary) line-clamp-2 leading-snug">
              {product.name}
            </h3>
            {product.description && (
              <p className="mt-1 text-xs text-(--color-text-secondary) line-clamp-2 leading-snug">
                {product.description}
              </p>
            )}
          </button>

          <div className="mt-auto space-y-2 pt-2 border-t border-(--color-border)/50">
            <div className="flex items-baseline gap-1.5 min-w-0">
              <span className="text-sm sm:text-base font-extrabold tabular-nums text-(--color-text-primary) whitespace-nowrap">
                {displayPrice > 0
                  ? formatCurrencyPrice(displayPrice, currencyLabel)
                  : t('productPage.noPrice')}
              </span>
              {discount !== null && product.compareAtPrice && (
                <span className="text-xs line-through tabular-nums text-(--color-text-muted) whitespace-nowrap">
                  {formatCurrencyPrice(product.compareAtPrice, currencyLabel)}
                </span>
              )}
            </div>

            {variants.length > 0 && (
              <div
                className="grid gap-1 rounded-lg border border-(--color-border) bg-(--color-surface-subtle) p-1"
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
                      className={`min-h-9 rounded-md px-1 text-xs font-bold transition-colors cursor-pointer truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) ${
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
              <div className="flex h-10 items-center justify-center rounded-lg bg-(--color-surface-subtle) px-3 text-xs font-bold text-(--color-text-secondary)">
                {t('templates.unavailable')}
              </div>
            ) : qty > 0 && !needsCustomizeModal ? (
              <div className="flex h-10 w-full items-center justify-between rounded-lg bg-(--color-primary) text-(--color-on-primary) shadow-xs">
                <button
                  type="button"
                  aria-label={t('cart.decreaseQuantity')}
                  onClick={handleDecrement}
                  className="flex h-10 min-w-10 items-center justify-center rounded-s-lg hover:opacity-85 cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="text-xs font-extrabold tabular-nums px-1">{qty}</span>
                <button
                  type="button"
                  aria-label={t('cart.increaseQuantity')}
                  onClick={handleAdd}
                  className="flex h-10 min-w-10 items-center justify-center rounded-e-lg hover:opacity-85 cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleAdd}
                className="flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-(--color-primary) px-3 text-xs font-extrabold text-(--color-on-primary) whitespace-nowrap shadow-xs transition-all hover:brightness-108 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
              >
                {needsCustomizeModal ? (
                  <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {needsCustomizeModal ? t('templates.customizeAdd') : t('templates.add')}
                </span>
                {qty > 0 && (
                  <span className="inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-black/25 px-1 text-[10px] font-extrabold tabular-nums">
                    {qty}
                  </span>
                )}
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
              <div className="grid grid-cols-1 min-[340px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {items.map(renderJuiceCard)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 min-[340px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {filteredProducts.map(renderJuiceCard)}
        </div>
      )}
    </section>
  );
}
