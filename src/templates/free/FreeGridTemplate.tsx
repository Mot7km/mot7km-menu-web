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

export function FreeGridTemplate({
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
  const { getProductQty, addSimpleProduct, decrementSimpleProduct } = useTemplateCart();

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

  const renderGridCard = (product: (typeof filteredProducts)[number]) => {
    const qty = getProductQty(product.id);
    const numericPrice = parseNumericPrice(product.price);
    const discount = getDiscountPercent(numericPrice, product.compareAtPrice);
    const hasCustomizations = Boolean(product.customizationOptions?.length);
    const unavailable = product.isAvailable === false;

    return (
      <article
        key={product.id}
        className={`group flex flex-col overflow-hidden rounded-2xl border border-(--color-border) bg-(--color-surface) transition-colors hover:border-(--color-primary)/50 shadow-xs ${
          unavailable ? 'opacity-60' : ''
        }`}
      >
        <div className="relative aspect-[4/3.5] sm:aspect-square w-full overflow-hidden bg-(--color-surface-subtle)">
          <button
            type="button"
            onClick={() => onOpenProduct(product.id)}
            className="relative block h-full w-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--color-primary)"
          >
            {product.image ? (
              <Image
                src={product.image}
                alt={product.name}
                fill
                sizes="(max-width: 339px) 92vw, (max-width: 767px) 46vw, (max-width: 1023px) 31vw, 260px"
                className="object-cover transition-transform duration-300 md:group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-(--color-text-muted)">
                <Utensils className="h-7 w-7" aria-hidden="true" />
              </div>
            )}
          </button>

          {discount !== null && (
            <span className="pointer-events-none absolute top-2 inset-s-2 z-10 rounded-md bg-(--color-sale-bg) px-2 py-0.5 text-[11px] font-extrabold text-(--color-sale-text) shadow-sm">
              {t('templates.saleOff', { percent: discount })}
            </span>
          )}

          {/* Floating Bottom-End Quick-Add / Stepper (Zero collision with price on 340–375px phones!) */}
          <div className="absolute bottom-2 inset-e-2 z-10">
            <TemplateQuantityControl
              productName={product.name}
              qty={qty}
              hasCustomizations={hasCustomizations}
              unavailable={unavailable}
              variant="floating"
              onAdd={() => addSimpleProduct(product)}
              onDecrement={() => decrementSimpleProduct(product.id)}
              onCustomize={() => onQuickCustomize(product)}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenProduct(product.id)}
          className="flex flex-1 flex-col justify-between gap-1.5 p-3 text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--color-primary)"
        >
          <div>
            <h3 className="text-xs xs:text-sm font-bold text-(--color-text-primary) line-clamp-2 leading-snug">
              {product.name}
            </h3>
            {product.description && (
              <p className="mt-0.5 text-[11px] sm:text-xs text-(--color-text-secondary) line-clamp-1">
                {product.description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-baseline gap-1.5 pt-1">
            <span className="text-sm font-extrabold tabular-nums text-(--color-text-primary)">
              {numericPrice > 0
                ? formatCurrencyPrice(numericPrice, currencyLabel)
                : t('productPage.noPrice')}
            </span>
            {discount !== null && product.compareAtPrice && (
              <span className="text-xs line-through tabular-nums text-(--color-text-muted)">
                {formatCurrencyPrice(product.compareAtPrice, currencyLabel)}
              </span>
            )}
          </div>
        </button>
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
                {items.map(renderGridCard)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 min-[340px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {filteredProducts.map(renderGridCard)}
        </div>
      )}
    </section>
  );
}
