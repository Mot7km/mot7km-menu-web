'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { Coffee, Plus } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { formatCurrencyPrice, parseNumericPrice } from '@/data/menu';
import { ProductSectionSkeleton } from '@/components/skeletons';
import type { TemplateViewProps } from '@/templates/types';
import { TemplateEmptyState } from '@/templates/shared/TemplateEmptyState';
import { getEffectiveVariants, inferTempBucket } from '@/templates/shared/templateHelpers';
import { useTemplateCart } from '@/templates/shared/useTemplateCart';

type TempFilter = 'all' | 'hot' | 'iced' | 'desserts';

export function CafeTemplate({
  filteredProducts,
  loading,
  currencyLabel,
  options,
  onOpenProduct,
  onQuickCustomize,
}: TemplateViewProps) {
  const t = useTranslations();
  const locale = useLocale();
  const { getProductQty, getVariantQty, addSimpleProduct, addVariantProduct } = useTemplateCart();
  const [tempFilter, setTempFilter] = useState<TempFilter>('all');
  const [showImagesOverride, setShowImagesOverride] = useState<boolean | null>(null);
  const showImages = showImagesOverride !== null ? showImagesOverride : options.showImages !== false;
  const sizeKey = t('templates.sizeLabel');

  const tempFiltered = useMemo(() => {
    if (tempFilter === 'all') return filteredProducts;
    const matched = filteredProducts.filter((p) => inferTempBucket(p) === tempFilter);
    return matched;
  }, [filteredProducts, tempFilter]);

  const filterOptions: Array<{ id: TempFilter; label: string }> = [
    { id: 'all', label: t('templates.all') },
    { id: 'hot', label: t('templates.hot') },
    { id: 'iced', label: t('templates.iced') },
    { id: 'desserts', label: t('templates.desserts') },
  ];

  if (loading && !filteredProducts.length) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <ProductSectionSkeleton count={6} layout="horizontal" />
      </div>
    );
  }

  return (
    <section id="menu-products" className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 space-y-5">
      <div className="sticky top-0 z-20 -mx-4 px-4 sm:-mx-6 sm:px-6 py-2.5 bg-(--color-background)/94 backdrop-blur-xl border-b border-(--color-border)/60 flex flex-wrap items-center justify-between gap-2.5">
        <div className="grid flex-1 min-w-60 grid-cols-4 rounded-2xl border border-(--color-border) bg-(--color-surface-subtle) p-1">
          {filterOptions.map((opt) => {
            const active = tempFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTempFilter(opt.id)}
                className={`min-h-10 rounded-xl text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) ${
                  active
                    ? 'bg-(--color-primary) text-(--color-on-primary) shadow-xs'
                    : 'text-(--color-text-secondary) hover:text-(--color-text-primary)'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowImagesOverride(!showImages)}
          className="min-h-10 shrink-0 rounded-xl border border-(--color-border) bg-(--color-surface) px-3.5 text-xs font-semibold text-(--color-text-secondary) hover:border-(--color-primary) hover:text-(--color-text-primary) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
        >
          {showImages ? t('templates.hideImages') : t('templates.showImages')}
        </button>
      </div>

      {tempFiltered.length === 0 ? (
        <TemplateEmptyState />
      ) : (
        <div className="overflow-hidden rounded-3xl border border-(--color-border) bg-(--color-surface) divide-y divide-(--color-border) shadow-xs">
          {tempFiltered.map((product) => {
            const variants = getEffectiveVariants(product, locale).slice(0, 3);
            const qty = getProductQty(product.id);
            const numericPrice = parseNumericPrice(product.price);
            const hasCustomizations = Boolean(product.customizationOptions?.length);
            const unavailable = product.isAvailable === false;

            return (
              <div
                key={product.id}
                className={`flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-3.5 sm:p-4 ${
                  unavailable ? 'opacity-55' : ''
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  {showImages && (
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product.id)}
                      className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-(--color-border)/60 bg-(--color-surface-subtle) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
                    >
                      {product.image ? (
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-(--color-text-muted)">
                          <Coffee className="h-5 w-5" aria-hidden="true" />
                        </div>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onOpenProduct(product.id)}
                    className="min-w-0 flex-1 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded-lg"
                  >
                    <h3 className="text-sm sm:text-base font-bold text-(--color-text-primary) truncate">
                      {product.name}
                    </h3>
                    {product.description && (
                      <p className="mt-0.5 text-xs text-(--color-text-secondary) truncate">
                        {product.description}
                      </p>
                    )}
                    {options.showCalories && product.calories && (
                      <span className="text-xs text-(--color-text-muted) tabular-nums">
                        {t('templates.calories', { count: product.calories })}
                      </span>
                    )}
                  </button>
                </div>

                {unavailable ? (
                  <span className="text-xs font-medium text-(--color-text-secondary)">
                    {t('templates.unavailable')}
                  </span>
                ) : variants.length > 0 ? (
                  <div className="flex items-center gap-1.5 shrink-0">
                    {variants.map((variant) => {
                      const vQty = getVariantQty(product.id, sizeKey, variant.displayLabel);
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => addVariantProduct(product, sizeKey, variant)}
                          className={`relative flex min-h-12 min-w-12 flex-col items-center justify-center rounded-xl border px-2 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) ${
                            vQty > 0
                              ? 'border-transparent bg-(--color-primary) text-(--color-on-primary)'
                              : 'border-(--color-border) bg-(--color-surface-subtle) text-(--color-text-primary) hover:border-(--color-primary)'
                          }`}
                        >
                          <span
                            className={`text-xs font-bold leading-none ${
                              vQty > 0 ? '' : 'text-(--color-primary)'
                            }`}
                          >
                            {variant.displayLabel}
                          </span>
                          <span className="mt-0.5 text-xs tabular-nums leading-tight">
                            {variant.price}
                          </span>
                          {vQty > 0 && (
                            <span className="absolute -top-1.5 -inset-e-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-(--color-text-primary) px-1 text-[11px] font-bold text-(--color-surface)">
                              {vQty}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="text-sm font-bold tabular-nums text-(--color-text-primary)">
                      {numericPrice > 0
                        ? formatCurrencyPrice(numericPrice, currencyLabel)
                        : t('productPage.noPrice')}
                    </span>
                    <button
                      type="button"
                      aria-label={t('productCard.addToCartSpecific', { name: product.name })}
                      onClick={() =>
                        hasCustomizations ? onQuickCustomize(product) : addSimpleProduct(product)
                      }
                      className={`flex h-10 min-w-10 items-center justify-center rounded-xl border px-2.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) ${
                        qty > 0
                          ? 'border-transparent bg-(--color-primary) text-(--color-on-primary)'
                          : 'border-(--color-border) bg-(--color-surface-subtle) text-(--color-text-primary) hover:border-(--color-primary)'
                      }`}
                    >
                      {qty > 0 ? qty : <Plus className="h-4 w-4" aria-hidden="true" />}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
