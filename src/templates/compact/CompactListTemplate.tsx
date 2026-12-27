'use client';

import { useMemo } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { formatCurrencyPrice, parseNumericPrice } from '@/data/menu';
import { ProductSectionSkeleton } from '@/components/skeletons';
import type { TemplateViewProps } from '@/templates/types';
import { TemplateCategoryBar } from '@/templates/shared/TemplateCategoryBar';
import { TemplateEmptyState } from '@/templates/shared/TemplateEmptyState';
import { getEffectiveVariants, groupProductsByCategory } from '@/templates/shared/templateHelpers';
import { useTemplateCart } from '@/templates/shared/useTemplateCart';

export function CompactListTemplate({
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
}: TemplateViewProps) {
  const t = useTranslations();
  const locale = useLocale();
  const { getProductQty, getVariantQty, addSimpleProduct, addVariantProduct } = useTemplateCart();
  const sizeKey = t('templates.sizeLabel');

  const columnLabels = useMemo(() => {
    if (Array.isArray(options.priceColumns) && options.priceColumns.length > 0) {
      return options.priceColumns.slice(0, 3);
    }
    const collected = new Set<string>();
    for (const product of filteredProducts) {
      const variants = getEffectiveVariants(product, locale);
      for (const v of variants) {
        collected.add(v.displayLabel);
        if (collected.size >= 3) break;
      }
      if (collected.size >= 3) break;
    }
    return Array.from(collected);
  }, [filteredProducts, locale, options.priceColumns]);

  const groups = useMemo(
    () => groupProductsByCategory(filteredProducts, t('productPage.noCategory')),
    [filteredProducts, t]
  );

  const hasMultiColumns = columnLabels.length >= 2;

  return (
    <section id="menu-products" className="mx-auto w-full max-w-4xl px-3 py-5 sm:px-6 space-y-4">
      <div className="sticky top-0 z-30 -mx-3 px-3 sm:-mx-6 sm:px-6 pt-2 pb-2 bg-(--color-background)/95 backdrop-blur-xl border-b border-(--color-border) space-y-2.5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute inset-s-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-(--color-text-muted)"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t('templates.searchCompact')}
            aria-label={t('templates.searchCompact')}
            className="w-full rounded-xl border border-(--color-border) bg-(--color-surface) py-2.5 ps-10 pe-10 text-base sm:text-sm text-(--color-text-primary) placeholder:text-(--color-text-muted) focus:border-(--color-primary) focus:outline-none focus:ring-2 focus:ring-(--color-primary)/25"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label={t('header.close')}
              onClick={() => onSearchChange('')}
              className="absolute inset-e-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg text-(--color-text-secondary) hover:bg-(--color-surface-subtle) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <TemplateCategoryBar
          categories={categories}
          activeCategory={activeCategory}
          onSelectCategory={onSelectCategory}
        />

        {hasMultiColumns && (
          <div className="grid grid-cols-12 items-center rounded-lg bg-(--color-surface-subtle) px-3 py-2 text-xs font-bold text-(--color-text-secondary)">
            <div className="col-span-6">{t('templates.itemColumn')}</div>
            {columnLabels.map((col) => (
              <div key={col} className="col-span-2 text-center truncate">
                {col}
              </div>
            ))}
          </div>
        )}
      </div>

      {loading && !filteredProducts.length ? (
        <ProductSectionSkeleton count={8} layout="horizontal" />
      ) : groups.length === 0 ? (
        <TemplateEmptyState />
      ) : (
        <div className="space-y-4">
          {groups.map(({ category, items }) => (
            <div key={category} className="overflow-hidden rounded-2xl border border-(--color-border) bg-(--color-surface)">
              <div className="border-b border-(--color-border) bg-(--color-surface-subtle)/70 px-3.5 py-2 text-xs sm:text-sm font-bold text-(--color-primary)">
                {category}
              </div>
              <div className="divide-y divide-(--color-border)">
                {items.map((product, index) => {
                  const variants = getEffectiveVariants(product, locale);
                  const numericPrice = parseNumericPrice(product.price);
                  const unavailable = product.isAvailable === false;
                  const qty = getProductQty(product.id);

                  return (
                    <div
                      key={product.id}
                      className={`grid grid-cols-12 items-center gap-1.5 px-3 py-2.5 ${
                        index % 2 === 1 ? 'bg-(--color-surface-subtle)/30' : ''
                      } ${unavailable ? 'opacity-55' : ''}`}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenProduct(product.id)}
                        className={`${
                          hasMultiColumns ? 'col-span-6' : 'col-span-8'
                        } text-start min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded`}
                      >
                        <div className="text-sm font-semibold text-(--color-text-primary) leading-snug line-clamp-2">
                          {product.name}
                        </div>
                      </button>

                      {hasMultiColumns ? (
                        columnLabels.map((col) => {
                          const match = variants.find(
                            (v) => v.displayLabel.toLowerCase() === col.toLowerCase() || v.label.toLowerCase() === col.toLowerCase()
                          );
                          if (!match) {
                            return (
                              <div key={col} className="col-span-2 text-center text-xs text-(--color-text-muted)">
                                —
                              </div>
                            );
                          }
                          const vQty = getVariantQty(product.id, sizeKey, match.displayLabel);
                          return (
                            <div key={col} className="col-span-2 flex justify-center">
                              <button
                                type="button"
                                disabled={unavailable}
                                onClick={() => addVariantProduct(product, sizeKey, match)}
                                className={`relative min-h-10 w-full rounded-lg border text-xs font-bold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) ${
                                  vQty > 0
                                    ? 'border-transparent bg-(--color-primary) text-(--color-on-primary)'
                                    : 'border-(--color-border) bg-(--color-surface-subtle) text-(--color-text-primary) hover:border-(--color-primary)'
                                }`}
                              >
                                {match.price}
                                {vQty > 0 && (
                                  <span className="absolute -top-1.5 -inset-e-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-(--color-text-primary) px-1 text-[11px] font-bold text-(--color-surface)">
                                    {vQty}
                                  </span>
                                )}
                              </button>
                            </div>
                          );
                        })
                      ) : (
                        <div className="col-span-4 flex items-center justify-end gap-2">
                          <span className="text-sm font-bold tabular-nums text-(--color-text-primary)">
                            {numericPrice > 0
                              ? formatCurrencyPrice(numericPrice, currencyLabel)
                              : '—'}
                          </span>
                          {!unavailable && (
                            <button
                              type="button"
                              aria-label={t('productCard.addToCartSpecific', { name: product.name })}
                              onClick={() => addSimpleProduct(product)}
                              className={`flex h-10 min-w-10 items-center justify-center rounded-xl border px-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) ${
                                qty > 0
                                  ? 'border-transparent bg-(--color-primary) text-(--color-on-primary)'
                                  : 'border-(--color-border) bg-(--color-surface-subtle) text-(--color-text-primary) hover:border-(--color-primary)'
                              }`}
                            >
                              {qty > 0 ? qty : <Plus className="h-4 w-4" aria-hidden="true" />}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          <p className="text-center text-xs text-(--color-text-secondary) pt-1">
            {t('templates.tapPriceHint')}
          </p>
        </div>
      )}
    </section>
  );
}
