'use client';

import { useMemo } from 'react';
import Image from 'next/image';
import { Utensils } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { formatCurrencyPrice, parseNumericPrice } from '@/data/menu';
import { ProductSectionSkeleton } from '@/components/skeletons';
import type { TemplateViewProps } from '@/templates/types';
import { TemplateEmptyState } from '@/templates/shared/TemplateEmptyState';
import { TemplateQuantityControl } from '@/templates/shared/TemplateQuantityControl';
import { TemplateStickyControls } from '@/templates/shared/TemplateStickyControls';
import { getDiscountPercent, groupProductsByCategory } from '@/templates/shared/templateHelpers';
import { useTemplateCart } from '@/templates/shared/useTemplateCart';

export function FreeListTemplate({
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
  const { getProductQty, addSimpleProduct, decrementSimpleProduct } = useTemplateCart();
  const showImages = options.showImages !== false;

  const groups = useMemo(
    () => groupProductsByCategory(filteredProducts, t('productPage.noCategory')),
    [filteredProducts, t]
  );

  if (loading && !filteredProducts.length) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        <ProductSectionSkeleton count={6} layout="horizontal" />
      </div>
    );
  }

  const showGroupHeaders = activeCategory === 'All' && groups.length > 1;

  const renderProductRow = (product: (typeof filteredProducts)[number]) => {
    const qty = getProductQty(product.id);
    const numericPrice = parseNumericPrice(product.price);
    const discount = getDiscountPercent(numericPrice, product.compareAtPrice);
    const hasCustomizations = Boolean(product.customizationOptions?.length);
    const unavailable = product.isAvailable === false;

    return (
      <article
        key={product.id}
        className={`flex items-stretch gap-3 sm:gap-3.5 rounded-2xl border border-(--color-border) bg-(--color-surface) p-3 transition-colors hover:border-(--color-primary)/50 shadow-xs ${
          unavailable ? 'opacity-60' : ''
        }`}
      >
        {showImages && (
          <button
            type="button"
            onClick={() => onOpenProduct(product.id)}
            className="relative h-22 w-22 sm:h-24 sm:w-24 shrink-0 self-center overflow-hidden rounded-xl bg-(--color-surface-subtle) border border-(--color-border)/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
          >
            {product.image ? (
              <Image
                src={product.image}
                alt={product.name}
                fill
                sizes="(max-width: 640px) 88px, 96px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-(--color-text-muted)">
                <Utensils className="h-5 w-5" aria-hidden="true" />
              </div>
            )}

            {discount !== null && (
              <span
                dir="ltr"
                className="absolute top-1.5 inset-s-1.5 rounded-md bg-(--color-sale-bg) px-1.5 py-0.5 text-[10px] font-extrabold text-(--color-sale-text) shadow-sm"
              >
                -{discount}%
              </span>
            )}
          </button>
        )}

        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
          <button
            type="button"
            onClick={() => onOpenProduct(product.id)}
            className="text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded-lg"
          >
            <h3 className="text-sm sm:text-base font-bold text-(--color-text-primary) leading-snug line-clamp-2">
              {product.name}
            </h3>
            {product.description && (
              <p className="mt-0.5 text-xs text-(--color-text-secondary) leading-relaxed line-clamp-2">
                {product.description}
              </p>
            )}
          </button>

          <div className="flex items-center justify-between gap-2 pt-0.5">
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
              onAdd={() => addSimpleProduct(product)}
              onDecrement={() => decrementSimpleProduct(product.id)}
              onCustomize={() => onQuickCustomize(product)}
            />
          </div>
        </div>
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                {items.map(renderProductRow)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {filteredProducts.map(renderProductRow)}
        </div>
      )}
    </section>
  );
}
