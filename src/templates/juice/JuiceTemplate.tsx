'use client';

import { useState } from 'react';
import Image from 'next/image';
import { CupSoda } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { formatCurrencyPrice, parseNumericPrice } from '@/data/menu';
import { ProductSectionSkeleton } from '@/components/skeletons';
import type { TemplateViewProps } from '@/templates/types';
import { TemplateCategoryBar } from '@/templates/shared/TemplateCategoryBar';
import { TemplateEmptyState } from '@/templates/shared/TemplateEmptyState';
import { getEffectiveVariants } from '@/templates/shared/templateHelpers';
import { useTemplateCart } from '@/templates/shared/useTemplateCart';

export function JuiceTemplate({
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
  const locale = useLocale();
  const { getProductQty, getVariantQty, addSimpleProduct, addVariantProduct } = useTemplateCart();
  const [selectedVariantByProduct, setSelectedVariantByProduct] = useState<Record<string, string>>({});
  const sizeKey = t('templates.sizeLabel');

  if (loading && !filteredProducts.length) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        <ProductSectionSkeleton count={6} layout="grid" />
      </div>
    );
  }

  return (
    <section id="menu-products" className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 space-y-5">
      {categories.length > 0 && (
        <div className="sticky top-0 z-20 -mx-4 px-4 sm:-mx-6 sm:px-6 py-2 bg-(--color-background)/94 backdrop-blur-xl border-b border-(--color-border)/60">
          <TemplateCategoryBar
            categories={categories}
            activeCategory={activeCategory}
            onSelectCategory={onSelectCategory}
          />
        </div>
      )}

      {filteredProducts.length === 0 ? (
        <TemplateEmptyState />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {filteredProducts.map((product) => {
            const variants = getEffectiveVariants(product, locale).slice(0, 3);
            const selectedId =
              selectedVariantByProduct[product.id] ??
              variants.find((v) => v.isDefault)?.id ??
              variants[0]?.id;
            const activeVariant = variants.find((v) => v.id === selectedId) ?? variants[0];
            const displayPrice = activeVariant
              ? activeVariant.price
              : parseNumericPrice(product.price);
            const qty = activeVariant
              ? getVariantQty(product.id, sizeKey, activeVariant.displayLabel)
              : getProductQty(product.id);
            const hasCustomizations = Boolean(product.customizationOptions?.length);
            const unavailable = product.isAvailable === false;

            return (
              <article
                key={product.id}
                className={`flex flex-col overflow-hidden rounded-3xl border border-(--color-border) bg-(--color-surface) shadow-xs transition-shadow hover:shadow-md ${
                  unavailable ? 'opacity-60' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => onOpenProduct(product.id)}
                  className="relative aspect-[3/4] w-full overflow-hidden bg-(--color-surface-subtle) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--color-primary)"
                >
                  {product.image ? (
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className="object-cover transition-transform duration-300 hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-(--color-text-muted)">
                      <CupSoda className="h-10 w-10" aria-hidden="true" />
                    </div>
                  )}

                  {product.dietaryTags?.[0] && (
                    <span className="absolute top-2.5 inset-s-2.5 rounded-full bg-(--color-surface)/92 px-2.5 py-0.5 text-xs font-semibold text-(--color-text-primary) backdrop-blur-sm">
                      {product.dietaryTags[0]}
                    </span>
                  )}
                </button>

                <div className="flex flex-1 flex-col justify-between gap-2.5 p-3">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product.id)}
                    className="text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded"
                  >
                    <h3 className="text-sm font-bold text-(--color-text-primary) line-clamp-1">
                      {product.name}
                    </h3>
                  </button>

                  <div className="space-y-2">
                    {variants.length > 0 && (
                      <div className="grid gap-1 rounded-xl border border-(--color-border) bg-(--color-surface-subtle) p-1" style={{ gridTemplateColumns: `repeat(${variants.length}, minmax(0, 1fr))` }}>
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
                              className={`min-h-9 rounded-lg px-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) truncate ${
                                active
                                  ? 'bg-(--color-primary) text-(--color-on-primary)'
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
                      <div className="rounded-xl bg-(--color-surface-subtle) py-2 text-center text-xs font-semibold text-(--color-text-secondary)">
                        {t('templates.unavailable')}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (activeVariant) addVariantProduct(product, sizeKey, activeVariant);
                          else if (hasCustomizations) onQuickCustomize(product);
                          else addSimpleProduct(product);
                        }}
                        className="flex min-h-10 w-full items-center justify-between rounded-xl bg-(--color-primary) px-3 text-xs font-bold text-(--color-on-primary) transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) focus-visible:ring-offset-2"
                      >
                        <span>{qty > 0 ? t('templates.inCart', { count: qty }) : t('templates.add')}</span>
                        <span className="tabular-nums">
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
          })}
        </div>
      )}
    </section>
  );
}
