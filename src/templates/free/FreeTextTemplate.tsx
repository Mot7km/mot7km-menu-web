'use client';

import { useMemo } from 'react';
import { Sparkles } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { formatCurrencyPrice, parseNumericPrice } from '@/data/menu';
import { ProductSectionSkeleton } from '@/components/skeletons';
import type { TemplateViewProps } from '@/templates/types';
import { TemplateEmptyState } from '@/templates/shared/TemplateEmptyState';
import { TemplateQuantityControl } from '@/templates/shared/TemplateQuantityControl';
import { TemplateStickyControls } from '@/templates/shared/TemplateStickyControls';
import { getDiscountPercent, groupProductsByCategory } from '@/templates/shared/templateHelpers';
import { useTemplateCart } from '@/templates/shared/useTemplateCart';

export function FreeTextTemplate({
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
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        <ProductSectionSkeleton count={6} layout="horizontal" />
      </div>
    );
  }

  const singleGroupLayout = groups.length === 1;

  return (
    <section id="menu-products" className="mx-auto w-full max-w-5xl px-4 py-5 sm:px-6 space-y-5">
      <TemplateStickyControls
        categories={categories}
        activeCategory={activeCategory}
        onSelectCategory={onSelectCategory}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
      />

      {groups.length === 0 ? (
        <TemplateEmptyState />
      ) : (
        <div
          className={
            singleGroupLayout
              ? 'space-y-4'
              : 'grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6 items-start'
          }
        >
          {groups.map(({ category, items }) => (
            <div key={category} className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-(--color-border)">
                <h2
                  className="text-base sm:text-lg font-extrabold text-(--color-primary)"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {category}
                </h2>
                <span className="rounded-full bg-(--color-surface-subtle) px-2.5 py-0.5 text-xs font-semibold text-(--color-text-secondary) tabular-nums">
                  {t('templates.itemsCount', { count: items.length })}
                </span>
              </div>

              <div
                className={
                  singleGroupLayout
                    ? 'grid grid-cols-1 md:grid-cols-2 gap-3'
                    : 'rounded-2xl border border-(--color-border) bg-(--color-surface) divide-y divide-(--color-border) overflow-hidden shadow-xs'
                }
              >
                {items.map((product) => {
                  const qty = getProductQty(product.id);
                  const numericPrice = parseNumericPrice(product.price);
                  const discount = getDiscountPercent(numericPrice, product.compareAtPrice);
                  const hasCustomizations = Boolean(product.customizationOptions?.length);
                  const unavailable = product.isAvailable === false;

                  return (
                    <article
                      key={product.id}
                      className={`flex items-start justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-(--color-surface-subtle)/50 ${
                        singleGroupLayout
                          ? 'rounded-2xl border border-(--color-border) bg-(--color-surface) shadow-xs'
                          : ''
                      } ${unavailable ? 'opacity-60' : ''}`}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenProduct(product.id)}
                        className="min-w-0 flex-1 text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded-lg"
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="text-sm sm:text-base font-bold text-(--color-text-primary) leading-snug line-clamp-2">
                            {product.name}
                          </h3>
                          {product.featured && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-(--color-primary-50) px-2 py-0.5 text-[10px] font-bold text-(--color-primary)">
                              <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                              {t('templates.featured')}
                            </span>
                          )}
                        </div>
                        {product.description && (
                          <p className="mt-1 text-xs sm:text-sm text-(--color-text-secondary) leading-relaxed line-clamp-2">
                            {product.description}
                          </p>
                        )}
                      </button>

                      <div className="flex items-center gap-2.5 shrink-0 pt-0.5">
                        <div className="flex flex-col items-end">
                          <span className="text-sm font-extrabold tabular-nums text-(--color-text-primary) whitespace-nowrap">
                            {numericPrice > 0
                              ? formatCurrencyPrice(numericPrice, currencyLabel)
                              : t('productPage.noPrice')}
                          </span>
                          {discount !== null && product.compareAtPrice && (
                            <span className="text-[11px] line-through tabular-nums text-(--color-text-muted) whitespace-nowrap">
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
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
