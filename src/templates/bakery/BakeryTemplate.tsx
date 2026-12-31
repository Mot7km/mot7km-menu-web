'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { CakeSlice, Clock, Minus, Plus, SlidersHorizontal, Sparkles } from 'lucide-react';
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

export function BakeryTemplate({
  categories,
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
  const [selectedUnitByProduct, setSelectedUnitByProduct] = useState<
    Record<string, string>
  >({});
  const unitKey = t('templates.unitLabel');

  const heroProduct = useMemo(() => {
    if (searchQuery.trim()) return null;
    return filteredProducts.find((p) => p.featured) ?? filteredProducts[0] ?? null;
  }, [filteredProducts, searchQuery]);

  const restProducts = useMemo(
    () =>
      heroProduct
        ? filteredProducts.filter((p) => p.id !== heroProduct.id)
        : filteredProducts,
    [filteredProducts, heroProduct]
  );

  const restGroups = useMemo(
    () => groupProductsByCategory(restProducts, t('productPage.noCategory')),
    [restProducts, t]
  );

  if (loading && !filteredProducts.length) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <ProductSectionSkeleton count={6} layout="grid" />
      </div>
    );
  }

  const renderCard = (product: (typeof filteredProducts)[number], isHero: boolean) => {
    const variants = getEffectiveVariants(product, locale);
    const selectedId =
      selectedUnitByProduct[product.id] ??
      variants.find((v) => v.isDefault)?.id ??
      variants[0]?.id;
    const activeVariant = variants.find((v) => v.id === selectedId) ?? variants[0];
    const displayPrice = activeVariant
      ? activeVariant.price
      : parseNumericPrice(product.price);
    const discount = getDiscountPercent(displayPrice, product.compareAtPrice);
    const qty = activeVariant
      ? getVariantQty(product.id, unitKey, activeVariant.displayLabel)
      : getProductQty(product.id);
    const hasCustomizations = Boolean(product.customizationOptions?.length);
    const needsCustomizeModal = activeVariant
      ? hasExtraCustomizationsBeyondSize(product)
      : hasCustomizations;
    const unavailable = product.isAvailable === false;
    const showPreorder = options.showPreorderNotice !== false;

    const handleAdd = () => {
      if (needsCustomizeModal) {
        onQuickCustomize(product, activeVariant?.id);
      } else if (activeVariant) {
        addVariantProduct(product, unitKey, activeVariant);
      } else {
        addSimpleProduct(product);
      }
    };

    const handleDecrement = () => {
      if (activeVariant) {
        decrementVariantProduct(product.id, unitKey, activeVariant.displayLabel);
      } else {
        decrementSimpleProduct(product.id);
      }
    };

    return (
      <article
        key={product.id}
        className={`group overflow-hidden rounded-2xl border border-(--color-border) bg-(--color-surface) shadow-xs transition-all duration-200 hover:border-(--color-primary)/50 hover:shadow-md ${
          isHero
            ? 'md:grid md:grid-cols-12 md:items-stretch'
            : 'flex flex-col justify-between'
        } ${unavailable ? 'opacity-60' : ''}`}
      >
        {/* Photo Pane — Editorial 7/5 split on Tablet/Desktop Hero so it never swallows a 768p laptop screen */}
        <button
          type="button"
          onClick={() => onOpenProduct(product.id)}
          className={`relative block w-full overflow-hidden bg-(--color-surface-subtle) cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--color-primary) ${
            isHero
              ? 'aspect-[16/10] md:col-span-7 md:aspect-auto md:min-h-[290px]'
              : 'aspect-[4/3]'
          }`}
        >
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes={
                isHero
                  ? '(max-width: 767px) 92vw, 620px'
                  : '(max-width: 419px) 92vw, (max-width: 1023px) 46vw, 360px'
              }
              className="object-cover transition-transform duration-500 md:group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-(--color-text-muted)">
              <CakeSlice className="h-10 w-10" aria-hidden="true" />
            </div>
          )}

          <div className="absolute top-2.5 inset-s-2.5 flex flex-wrap items-center gap-1.5 max-w-[82%]">
            {isHero && (
              <span className="inline-flex items-center gap-1 rounded-full bg-(--color-primary) px-2.5 py-0.5 text-[11px] font-extrabold text-(--color-on-primary) shadow-sm">
                <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{t('templates.featured')}</span>
              </span>
            )}
            {showPreorder && (
              <span className="inline-flex items-center gap-1 rounded-full bg-(--color-surface)/94 px-2.5 py-0.5 text-[11px] font-bold text-(--color-text-primary) backdrop-blur-sm shadow-xs">
                <Clock className="h-3 w-3 text-(--color-primary) shrink-0" aria-hidden="true" />
                <span>
                  {product.leadTimeHours && product.leadTimeHours > 0
                    ? t('templates.preorderNotice', { hours: product.leadTimeHours })
                    : t('templates.readyToday')}
                </span>
              </span>
            )}
          </div>

          {discount !== null && (
            <span
              dir="ltr"
              className="absolute top-2.5 inset-e-2.5 rounded-md bg-(--color-sale-bg) px-2 py-0.5 text-[11px] font-extrabold text-(--color-sale-text) shadow-sm"
            >
              -{discount}%
            </span>
          )}
        </button>

        {/* Content & Unit Selection Pane */}
        <div
          className={`flex flex-1 flex-col justify-between gap-3 ${
            isHero ? 'p-4 sm:p-6 md:col-span-5' : 'p-3.5 sm:p-4'
          }`}
        >
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2.5">
              <button
                type="button"
                onClick={() => onOpenProduct(product.id)}
                className="min-w-0 flex-1 text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded"
              >
                <h3
                  className={`${
                    isHero ? 'text-lg sm:text-xl' : 'text-sm sm:text-base'
                  } font-extrabold text-(--color-text-primary) leading-snug line-clamp-2`}
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {product.name}
                </h3>
                {(product.servingInfo || product.description) && (
                  <p className="mt-1 text-xs sm:text-sm text-(--color-text-secondary) leading-relaxed line-clamp-2">
                    {product.servingInfo ? `${product.servingInfo} • ` : ''}
                    {product.description}
                  </p>
                )}
              </button>

              <div className="shrink-0 text-end">
                <span className="block text-sm sm:text-base font-extrabold tabular-nums text-(--color-primary) whitespace-nowrap">
                  {displayPrice > 0
                    ? formatCurrencyPrice(displayPrice, currencyLabel)
                    : t('productPage.noPrice')}
                </span>
                {discount !== null && product.compareAtPrice && (
                  <span className="block text-xs line-through tabular-nums text-(--color-text-muted) whitespace-nowrap">
                    {formatCurrencyPrice(product.compareAtPrice, currencyLabel)}
                  </span>
                )}
              </div>
            </div>

            {/* High-Contrast Unit Pills WITH Visible Prices */}
            {variants.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {variants.map((variant) => {
                  const active = activeVariant?.id === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setSelectedUnitByProduct((prev) => ({
                          ...prev,
                          [product.id]: variant.id,
                        }))
                      }
                      className={`h-10 rounded-lg border px-3 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) ${
                        active
                          ? 'border-transparent bg-(--color-primary) text-(--color-on-primary) shadow-xs'
                          : 'border-(--color-border) bg-(--color-surface-subtle) text-(--color-text-secondary) hover:border-(--color-primary)/60 hover:text-(--color-text-primary)'
                      }`}
                    >
                      <span>{variant.displayLabel}</span>
                      <span className="mx-1 opacity-60">·</span>
                      <span className="tabular-nums">
                        {formatCurrencyPrice(variant.price, currencyLabel)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {unavailable ? (
            <div className="flex h-10 items-center justify-center rounded-lg bg-(--color-surface-subtle) px-4 text-xs font-bold text-(--color-text-secondary)">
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
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="text-xs font-extrabold tabular-nums whitespace-nowrap px-2">
                {t('templates.inCart', { count: qty })} ·{' '}
                {formatCurrencyPrice(displayPrice * qty, currencyLabel)}
              </span>
              <button
                type="button"
                aria-label={t('cart.increaseQuantity')}
                onClick={handleAdd}
                className="flex h-10 min-w-10 items-center justify-center rounded-e-lg hover:opacity-85 cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-(--color-primary) px-4 text-xs sm:text-sm font-extrabold text-(--color-on-primary) whitespace-nowrap shadow-xs transition-all hover:brightness-108 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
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
      </article>
    );
  };

  const showGroupHeaders = activeCategory === 'All' && restGroups.length > 1;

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
      ) : (
        <div className="space-y-6">
          {heroProduct && renderCard(heroProduct, true)}

          {restProducts.length > 0 &&
            (showGroupHeaders ? (
              <div className="space-y-6">
                {restGroups.map(({ category, items }) => (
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
                    <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
                      {items.map((product) => renderCard(product, false))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
                {restProducts.map((product) => renderCard(product, false))}
              </div>
            ))}
        </div>
      )}
    </section>
  );
}
