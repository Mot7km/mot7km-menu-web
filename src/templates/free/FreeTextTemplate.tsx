'use client';

import { useMemo } from 'react';
import { Minus, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { formatCurrencyPrice, parseNumericPrice } from '@/data/menu';
import { ProductSectionSkeleton } from '@/components/skeletons';
import type { TemplateViewProps } from '@/templates/types';
import { TemplateCategoryBar } from '@/templates/shared/TemplateCategoryBar';
import { TemplateEmptyState } from '@/templates/shared/TemplateEmptyState';
import { groupProductsByCategory } from '@/templates/shared/templateHelpers';
import { useTemplateCart } from '@/templates/shared/useTemplateCart';

export function FreeTextTemplate({
  categories,
  filteredProducts,
  activeCategory,
  onSelectCategory,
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
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
        <ProductSectionSkeleton count={6} layout="horizontal" />
      </div>
    );
  }

  return (
    <section id="menu-products" className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 space-y-5">
      {categories.length > 0 && (
        <div className="sticky top-0 z-20 -mx-4 px-4 sm:-mx-6 sm:px-6 py-2 bg-(--color-background)/95 backdrop-blur-md border-b border-(--color-border)/60">
          <TemplateCategoryBar
            categories={categories}
            activeCategory={activeCategory}
            onSelectCategory={onSelectCategory}
          />
        </div>
      )}

      {groups.length === 0 ? (
        <TemplateEmptyState />
      ) : (
        <div className="space-y-6">
          {groups.map(({ category, items }) => (
            <div key={category} className="space-y-2.5">
              <h2
                className="text-base sm:text-lg font-bold text-(--color-primary) pb-1 border-b border-(--color-border)"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {category}
              </h2>
              <div className="rounded-2xl border border-(--color-border) bg-(--color-surface) divide-y divide-(--color-border) overflow-hidden">
                {items.map((product) => {
                  const qty = getProductQty(product.id);
                  const numericPrice = parseNumericPrice(product.price);
                  const hasCustomizations = Boolean(product.customizationOptions?.length);
                  const unavailable = product.isAvailable === false;

                  return (
                    <article
                      key={product.id}
                      className={`flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-(--color-surface-subtle)/50 ${
                        unavailable ? 'opacity-60' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenProduct(product.id)}
                        className="min-w-0 flex-1 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded-lg"
                      >
                        <h3 className="text-sm sm:text-base font-bold text-(--color-text-primary) truncate">
                          {product.name}
                        </h3>
                        {product.description && (
                          <p className="mt-0.5 text-xs sm:text-sm text-(--color-text-secondary) line-clamp-1">
                            {product.description}
                          </p>
                        )}
                      </button>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="text-sm font-bold tabular-nums text-(--color-text-primary)">
                          {numericPrice > 0
                            ? formatCurrencyPrice(numericPrice, currencyLabel)
                            : t('productPage.noPrice')}
                        </span>

                        {unavailable ? (
                          <span className="text-xs font-medium text-(--color-text-secondary)">
                            {t('templates.unavailable')}
                          </span>
                        ) : qty > 0 && !hasCustomizations ? (
                          <div className="inline-flex items-center rounded-xl border border-(--color-border) bg-(--color-primary) text-(--color-on-primary)">
                            <button
                              type="button"
                              aria-label={t('cart.decreaseQuantity')}
                              onClick={() => decrementSimpleProduct(product.id)}
                              className="flex h-10 w-9 items-center justify-center rounded-s-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span className="min-w-5 text-center text-xs font-bold tabular-nums">
                              {qty}
                            </span>
                            <button
                              type="button"
                              aria-label={t('cart.increaseQuantity')}
                              onClick={() => addSimpleProduct(product)}
                              className="flex h-10 w-9 items-center justify-center rounded-e-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            aria-label={t('productCard.addToCartSpecific', { name: product.name })}
                            onClick={() =>
                              hasCustomizations ? onQuickCustomize(product) : addSimpleProduct(product)
                            }
                            className="flex h-10 min-w-10 items-center justify-center rounded-xl border border-(--color-border) bg-(--color-surface-subtle) px-2.5 text-sm font-bold text-(--color-text-primary) transition-colors hover:border-(--color-primary) hover:bg-(--color-primary) hover:text-(--color-on-primary) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
                          >
                            {qty > 0 ? qty : <Plus className="h-4 w-4" aria-hidden="true" />}
                          </button>
                        )}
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
