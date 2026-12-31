'use client';

import { useMemo } from 'react';
import { Minus } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { formatCurrencyPrice, parseNumericPrice, type Product } from '@/data/menu';
import { ProductSectionSkeleton } from '@/components/skeletons';
import type { TemplateViewProps } from '@/templates/types';
import { TemplateEmptyState } from '@/templates/shared/TemplateEmptyState';
import { TemplateQuantityControl } from '@/templates/shared/TemplateQuantityControl';
import { TemplateStickyControls } from '@/templates/shared/TemplateStickyControls';
import {
  getEffectiveVariants,
  groupProductsByCategory,
  hasExtraCustomizationsBeyondSize,
} from '@/templates/shared/templateHelpers';
import { useTemplateCart } from '@/templates/shared/useTemplateCart';

function resolveCategoryColumns(
  items: Product[],
  locale: string,
  explicitColumns?: string[] | null
): string[] {
  const collected = new Set<string>();
  for (const product of items) {
    const variants = getEffectiveVariants(product, locale);
    for (const v of variants) {
      collected.add(v.displayLabel);
      if (collected.size >= 3) break;
    }
    if (collected.size >= 3) break;
  }

  // Only apply global explicit columns if at least one item in this category matches them
  if (Array.isArray(explicitColumns) && explicitColumns.length >= 2) {
    const trimmed = explicitColumns.slice(0, 3);
    const hasMatch = items.some((p) => {
      const variants = getEffectiveVariants(p, locale);
      return variants.some((v) =>
        trimmed.some(
          (col) =>
            v.displayLabel.toLowerCase() === col.toLowerCase() ||
            v.label.toLowerCase() === col.toLowerCase()
        )
      );
    });
    if (hasMatch) return trimmed;
  }

  return collected.size >= 2 ? Array.from(collected) : [];
}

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
  const sizeKey = t('templates.sizeLabel');

  const groups = useMemo(() => {
    const raw = groupProductsByCategory(filteredProducts, t('productPage.noCategory'));
    return raw.map((group) => ({
      ...group,
      columns: resolveCategoryColumns(group.items, locale, options.priceColumns),
    }));
  }, [filteredProducts, locale, options.priceColumns, t]);

  return (
    <section id="menu-products" className="mx-auto w-full max-w-6xl px-3.5 py-5 sm:px-6 space-y-4">
      <TemplateStickyControls
        categories={categories}
        activeCategory={activeCategory}
        onSelectCategory={onSelectCategory}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        defaultSearchOpen
      />

      {loading && !filteredProducts.length ? (
        <ProductSectionSkeleton count={8} layout="horizontal" />
      ) : groups.length === 0 ? (
        <TemplateEmptyState />
      ) : (
        <div className="space-y-4">
          <div
            className={
              groups.length > 1
                ? 'grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 items-start'
                : 'space-y-4 max-w-4xl mx-auto'
            }
          >
            {groups.map(({ category, items, columns }) => {
              const hasCategoryMultiCols = columns.length >= 2;
              const nameColSpan =
                columns.length === 3
                  ? 'col-span-6'
                  : columns.length === 2
                    ? 'col-span-8'
                    : 'col-span-7';

              return (
                <div
                  key={category}
                  className="overflow-hidden rounded-2xl border border-(--color-border) bg-(--color-surface) shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-(--color-border) bg-(--color-surface-subtle)/75 px-3.5 py-2.5">
                    <h2
                      className="text-sm sm:text-base font-extrabold text-(--color-primary)"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {category}
                    </h2>
                    <span className="text-[11px] font-semibold text-(--color-text-secondary)">
                      {t('templates.pricesIn', { currency: currencyLabel })}
                    </span>
                  </div>

                  {hasCategoryMultiCols && (
                    <div className="grid grid-cols-12 items-center border-b border-(--color-border)/70 bg-(--color-surface-subtle)/40 px-3 py-1.5 text-[11px] font-bold text-(--color-text-secondary)">
                      <div className={nameColSpan}>{t('templates.itemColumn')}</div>
                      {columns.map((col) => (
                        <div key={col} className="col-span-2 text-center truncate">
                          {col}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="divide-y divide-(--color-border)">
                    {items.map((product, index) => {
                      const variants = getEffectiveVariants(product, locale);
                      const numericPrice = parseNumericPrice(product.price);
                      const unavailable = product.isAvailable === false;
                      const qty = getProductQty(product.id);
                      const hasCustomizations = Boolean(product.customizationOptions?.length);
                      const needsCustomizeModalForSize = hasExtraCustomizationsBeyondSize(product);

                      // Check if this specific item actually matches at least one column in this category
                      const matchedColumns = hasCategoryMultiCols
                        ? columns.map((col) =>
                            variants.find(
                              (v) =>
                                v.displayLabel.toLowerCase() === col.toLowerCase() ||
                                v.label.toLowerCase() === col.toLowerCase()
                            )
                          )
                        : [];
                      const itemUsesMultiCols =
                        hasCategoryMultiCols && matchedColumns.some(Boolean);

                      return (
                        <div
                          key={product.id}
                          className={`grid grid-cols-12 items-center gap-1.5 px-3 py-2.5 ${
                            index % 2 === 1 ? 'bg-(--color-surface-subtle)/25' : ''
                          } ${unavailable ? 'opacity-55' : ''}`}
                        >
                          <button
                            type="button"
                            onClick={() => onOpenProduct(product.id)}
                            className={`${
                              itemUsesMultiCols ? nameColSpan : 'col-span-7'
                            } text-start min-w-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded`}
                          >
                            <div className="text-sm font-bold text-(--color-text-primary) leading-snug line-clamp-2">
                              {product.name}
                            </div>
                            {product.description && !itemUsesMultiCols && (
                              <p className="mt-0.5 text-xs text-(--color-text-secondary) line-clamp-1">
                                {product.description}
                              </p>
                            )}
                          </button>

                          {itemUsesMultiCols ? (
                            matchedColumns.map((match, colIdx) => {
                              const col = columns[colIdx];
                              if (!match) {
                                return (
                                  <div
                                    key={col}
                                    className="col-span-2 text-center text-xs text-(--color-text-muted)"
                                  >
                                    —
                                  </div>
                                );
                              }
                              const vQty = getVariantQty(product.id, sizeKey, match.displayLabel);
                              return (
                                <div key={col} className="col-span-2 relative flex justify-center">
                                  <button
                                    type="button"
                                    disabled={unavailable}
                                    onClick={() => {
                                      if (needsCustomizeModalForSize) {
                                        onQuickCustomize(product, match.id);
                                      } else {
                                        addVariantProduct(product, sizeKey, match);
                                      }
                                    }}
                                    className={`relative min-h-11 w-full rounded-xl border text-xs font-extrabold tabular-nums transition-colors cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) ${
                                      vQty > 0
                                        ? 'border-transparent bg-(--color-primary) text-(--color-on-primary) shadow-xs'
                                        : 'border-(--color-border) bg-(--color-surface-subtle) text-(--color-text-primary) hover:border-(--color-primary)'
                                    }`}
                                  >
                                    {match.price}
                                  </button>

                                  {vQty > 0 && !needsCustomizeModalForSize && (
                                    <button
                                      type="button"
                                      aria-label={t('cart.decreaseQuantity')}
                                      onClick={() =>
                                        decrementVariantProduct(
                                          product.id,
                                          sizeKey,
                                          match.displayLabel
                                        )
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
                            })
                          ) : (
                            <div className="col-span-5 flex items-center justify-end gap-2">
                              <span className="text-sm font-extrabold tabular-nums text-(--color-text-primary) whitespace-nowrap">
                                {numericPrice > 0
                                  ? formatCurrencyPrice(numericPrice, currencyLabel)
                                  : '—'}
                              </span>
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
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-center text-xs text-(--color-text-secondary) pt-1">
            {t('templates.tapPriceHint')}
          </p>
        </div>
      )}
    </section>
  );
}
