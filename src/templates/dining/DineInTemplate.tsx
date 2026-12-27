'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Sparkles, Utensils } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { formatCurrencyPrice, parseNumericPrice } from '@/data/menu';
import { ProductSectionSkeleton } from '@/components/skeletons';
import type { TemplateViewProps } from '@/templates/types';
import { TemplateCategoryBar } from '@/templates/shared/TemplateCategoryBar';
import { TemplateEmptyState } from '@/templates/shared/TemplateEmptyState';
import { useTemplateCart } from '@/templates/shared/useTemplateCart';

export function DineInTemplate({
  categories,
  filteredProducts,
  activeCategory,
  onSelectCategory,
  loading,
  currencyLabel,
  options,
  onOpenProduct,
  onQuickCustomize,
}: TemplateViewProps) {
  const t = useTranslations();
  const { getProductQty, addSimpleProduct } = useTemplateCart();
  const [fineModeOverride, setFineModeOverride] = useState<boolean | null>(null);
  const isFineDining =
    fineModeOverride !== null ? fineModeOverride : options.variant === 'fine_dining';

  if (loading && !filteredProducts.length) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <ProductSectionSkeleton count={6} layout="horizontal" />
      </div>
    );
  }

  return (
    <section id="menu-products" className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 space-y-5">
      <div className="flex flex-col items-center gap-3">
        <div className="inline-flex rounded-xl border border-(--color-border) bg-(--color-surface-subtle) p-1">
          <button
            type="button"
            aria-pressed={!isFineDining}
            onClick={() => setFineModeOverride(false)}
            className={`min-h-9 rounded-lg px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) ${
              !isFineDining
                ? 'bg-(--color-surface) text-(--color-text-primary) shadow-xs'
                : 'text-(--color-text-secondary) hover:text-(--color-text-primary)'
            }`}
          >
            {t('templates.casualView')}
          </button>
          <button
            type="button"
            aria-pressed={isFineDining}
            onClick={() => setFineModeOverride(true)}
            className={`min-h-9 rounded-lg px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) ${
              isFineDining
                ? 'bg-(--color-surface) text-(--color-text-primary) shadow-xs'
                : 'text-(--color-text-secondary) hover:text-(--color-text-primary)'
            }`}
          >
            {t('templates.fineDiningView')}
          </button>
        </div>

        <div className="w-full">
          <TemplateCategoryBar
            categories={categories}
            activeCategory={activeCategory}
            onSelectCategory={onSelectCategory}
            variant="underline"
          />
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <TemplateEmptyState />
      ) : isFineDining ? (
        <div className="rounded-2xl border border-(--color-border) bg-(--color-surface) p-5 sm:p-8 shadow-sm ring-1 ring-inset ring-(--color-border) ring-offset-4 ring-offset-(--color-surface)">
          <div className="space-y-6">
            {filteredProducts.map((product) => {
              const qty = getProductQty(product.id);
              const numericPrice = parseNumericPrice(product.price);
              const hasCustomizations = Boolean(product.customizationOptions?.length);
              const unavailable = product.isAvailable === false;

              return (
                <article
                  key={product.id}
                  className={`space-y-1.5 border-b border-(--color-border)/60 pb-5 last:border-b-0 last:pb-0 ${
                    unavailable ? 'opacity-55' : ''
                  }`}
                >
                  <div className="flex items-baseline gap-2.5">
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product.id)}
                      className="text-start text-base sm:text-lg font-bold text-(--color-text-primary) hover:text-(--color-primary) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {product.name}
                    </button>
                    <span
                      aria-hidden="true"
                      className="flex-1 border-b border-dotted border-(--color-border-strong)"
                    />
                    <span className="shrink-0 text-sm sm:text-base font-bold tabular-nums text-(--color-text-primary)">
                      {numericPrice > 0
                        ? formatCurrencyPrice(numericPrice, currencyLabel)
                        : t('productPage.noPrice')}
                    </span>
                  </div>

                  {product.description && (
                    <p className="text-sm text-(--color-text-secondary) leading-relaxed max-w-2xl">
                      {product.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {(product.isChefChoice || product.featured) && (
                        <span className="inline-flex items-center gap-1 font-semibold text-(--color-primary)">
                          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          {t('templates.chefChoice')}
                        </span>
                      )}
                      {product.dietaryTags?.map((tag) => (
                        <span key={tag} className="text-(--color-text-secondary)">
                          {tag}
                        </span>
                      ))}
                      {options.showCalories && product.calories && (
                        <span className="text-(--color-text-secondary) tabular-nums">
                          {t('templates.calories', { count: product.calories })}
                        </span>
                      )}
                    </div>

                    {!unavailable && (
                      <button
                        type="button"
                        onClick={() =>
                          hasCustomizations ? onQuickCustomize(product) : addSimpleProduct(product)
                        }
                        className={`min-h-9 rounded-lg border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) ${
                          qty > 0
                            ? 'border-transparent bg-(--color-primary) text-(--color-on-primary)'
                            : 'border-(--color-border) bg-(--color-surface) text-(--color-text-primary) hover:border-(--color-primary)'
                        }`}
                      >
                        {qty > 0 ? t('templates.inCart', { count: qty }) : t('templates.add')}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredProducts.map((product) => {
            const qty = getProductQty(product.id);
            const numericPrice = parseNumericPrice(product.price);
            const hasCustomizations = Boolean(product.customizationOptions?.length);
            const unavailable = product.isAvailable === false;

            return (
              <article
                key={product.id}
                className={`flex items-start gap-4 rounded-2xl border border-(--color-border) bg-(--color-surface) p-4 shadow-xs transition-colors hover:border-(--color-primary)/45 ${
                  unavailable ? 'opacity-60' : ''
                }`}
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {(product.isChefChoice || product.featured) && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-(--color-primary-50) px-2.5 py-0.5 text-xs font-semibold text-(--color-primary)">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        {t('templates.chefChoice')}
                      </span>
                    )}
                    {product.dietaryTags?.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-(--color-surface-subtle) px-2 py-0.5 text-xs font-medium text-(--color-text-secondary)"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenProduct(product.id)}
                    className="text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded"
                  >
                    <h3 className="text-base font-bold text-(--color-text-primary)">{product.name}</h3>
                    {product.description && (
                      <p className="mt-1 text-sm text-(--color-text-secondary) leading-relaxed line-clamp-2">
                        {product.description}
                      </p>
                    )}
                  </button>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="text-sm sm:text-base font-bold tabular-nums text-(--color-text-primary)">
                      {numericPrice > 0
                        ? formatCurrencyPrice(numericPrice, currencyLabel)
                        : t('productPage.noPrice')}
                    </span>

                    {!unavailable && (
                      <button
                        type="button"
                        onClick={() =>
                          hasCustomizations ? onQuickCustomize(product) : addSimpleProduct(product)
                        }
                        className={`min-h-10 rounded-xl border px-4 text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) ${
                          qty > 0
                            ? 'border-transparent bg-(--color-primary) text-(--color-on-primary)'
                            : 'border-(--color-primary) bg-(--color-surface) text-(--color-primary) hover:bg-(--color-primary) hover:text-(--color-on-primary)'
                        }`}
                      >
                        {qty > 0 ? t('templates.inCart', { count: qty }) : t('productCard.addToCart')}
                      </button>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenProduct(product.id)}
                  className="relative h-24 w-24 sm:h-28 sm:w-28 shrink-0 overflow-hidden rounded-2xl bg-(--color-surface-subtle) border border-(--color-border)/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
                >
                  {product.image ? (
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-(--color-text-muted)">
                      <Utensils className="h-6 w-6" aria-hidden="true" />
                    </div>
                  )}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
