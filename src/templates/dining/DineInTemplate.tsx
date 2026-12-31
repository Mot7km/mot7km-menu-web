'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { BookOpen, ImageIcon, Sparkles, Utensils } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { formatCurrencyPrice, parseNumericPrice } from '@/data/menu';
import { ProductSectionSkeleton } from '@/components/skeletons';
import type { TemplateViewProps } from '@/templates/types';
import { TemplateEmptyState } from '@/templates/shared/TemplateEmptyState';
import { TemplateQuantityControl } from '@/templates/shared/TemplateQuantityControl';
import { TemplateStickyControls } from '@/templates/shared/TemplateStickyControls';
import { getDiscountPercent, groupProductsByCategory } from '@/templates/shared/templateHelpers';
import { useTemplateCart } from '@/templates/shared/useTemplateCart';

export function DineInTemplate({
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
  const [fineModeOverride, setFineModeOverride] = useState<boolean | null>(null);
  const isFineDining =
    fineModeOverride !== null ? fineModeOverride : options.variant === 'fine_dining';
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

  const viewToggleButton = (
    <button
      type="button"
      onClick={() => setFineModeOverride(!isFineDining)}
      aria-label={isFineDining ? t('templates.casualView') : t('templates.fineDiningView')}
      title={isFineDining ? t('templates.casualView') : t('templates.fineDiningView')}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-(--color-border) bg-(--color-surface) px-3 text-xs font-bold text-(--color-text-secondary) hover:border-(--color-primary)/60 hover:text-(--color-text-primary) transition-colors cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
    >
      {isFineDining ? (
        <>
          <ImageIcon className="h-3.5 w-3.5 text-(--color-primary)" aria-hidden="true" />
          <span className="hidden sm:inline">{t('templates.casualView')}</span>
        </>
      ) : (
        <>
          <BookOpen className="h-3.5 w-3.5 text-(--color-primary)" aria-hidden="true" />
          <span className="hidden sm:inline">{t('templates.fineDiningView')}</span>
        </>
      )}
    </button>
  );

  return (
    <section id="menu-products" className="mx-auto w-full max-w-5xl px-4 py-5 sm:px-6 space-y-6">
      <TemplateStickyControls
        categories={categories}
        activeCategory={activeCategory}
        onSelectCategory={onSelectCategory}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        variant="underline"
        trailingSlot={viewToggleButton}
      />

      {groups.length === 0 ? (
        <TemplateEmptyState />
      ) : isFineDining ? (
        /* Editorial Fine Dining Spread — Ornamental Course Headings & 2-Col Desktop Menu Sheet */
        <div className="rounded-3xl border border-(--color-border) bg-(--color-surface) p-5 sm:p-8 lg:p-10 shadow-sm ring-1 ring-inset ring-(--color-border) ring-offset-4 ring-offset-(--color-surface) space-y-8">
          {groups.map(({ category, items }) => (
            <div key={category} className="space-y-5">
              <div className="flex items-center justify-center gap-3">
                <span aria-hidden="true" className="h-px flex-1 max-w-20 bg-(--color-border-strong)" />
                <h2
                  className="text-base sm:text-xl font-extrabold tracking-wide text-(--color-primary) text-center"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {category}
                </h2>
                <span aria-hidden="true" className="h-px flex-1 max-w-20 bg-(--color-border-strong)" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-10 gap-y-6">
                {items.map((product) => {
                  const qty = getProductQty(product.id);
                  const numericPrice = parseNumericPrice(product.price);
                  const discount = getDiscountPercent(numericPrice, product.compareAtPrice);
                  const hasCustomizations = Boolean(product.customizationOptions?.length);
                  const unavailable = product.isAvailable === false;

                  return (
                    <article
                      key={product.id}
                      className={`flex flex-col justify-between gap-2 border-b border-(--color-border)/60 pb-5 ${
                        unavailable ? 'opacity-55' : ''
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-baseline gap-2.5">
                          <button
                            type="button"
                            onClick={() => onOpenProduct(product.id)}
                            className="text-start text-base sm:text-lg font-bold text-(--color-text-primary) hover:text-(--color-primary) cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded"
                            style={{ fontFamily: 'var(--font-display)' }}
                          >
                            {product.name}
                          </button>
                          <span
                            aria-hidden="true"
                            className="flex-1 border-b border-dotted border-(--color-border-strong)"
                          />
                          <div className="shrink-0 text-end">
                            <span className="text-sm sm:text-base font-extrabold tabular-nums text-(--color-text-primary)">
                              {numericPrice > 0
                                ? formatCurrencyPrice(numericPrice, currencyLabel)
                                : t('productPage.noPrice')}
                            </span>
                            {discount !== null && product.compareAtPrice && (
                              <span className="ms-1.5 text-xs line-through tabular-nums text-(--color-text-muted)">
                                {formatCurrencyPrice(product.compareAtPrice, currencyLabel)}
                              </span>
                            )}
                          </div>
                        </div>

                        {product.description && (
                          <p className="text-xs sm:text-sm text-(--color-text-secondary) leading-relaxed">
                            {product.description}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          {(product.isChefChoice || product.featured) && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-(--color-primary-50) px-2.5 py-0.5 font-bold text-(--color-primary)">
                              <Sparkles className="h-3 w-3" aria-hidden="true" />
                              {t('templates.chefChoice')}
                            </span>
                          )}
                          {product.dietaryTags?.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-(--color-surface-subtle) px-2 py-0.5 font-medium text-(--color-text-secondary)"
                            >
                              {tag}
                            </span>
                          ))}
                          {product.calories ? (
                            <span className="text-(--color-text-muted) tabular-nums">
                              {t('templates.calories', { count: product.calories })}
                            </span>
                          ) : null}
                        </div>

                        <TemplateQuantityControl
                          productName={product.name}
                          qty={qty}
                          hasCustomizations={hasCustomizations}
                          unavailable={unavailable}
                          pillLabel={hasCustomizations ? t('templates.customizeAdd') : t('templates.add')}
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
      ) : (
        /* Casual Hospitality View — Course Headers + Balanced 2-Column Photo Cards on Tablet/Desktop */
        <div className="space-y-7">
          {groups.map(({ category, items }) => (
            <div key={category} className="space-y-3.5">
              {(activeCategory === 'All' || groups.length > 1) && (
                <div className="flex items-center justify-between gap-2">
                  <h2
                    className="accent-line text-lg sm:text-xl font-extrabold text-(--color-text-primary)"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {category}
                  </h2>
                  <span className="text-xs font-semibold text-(--color-text-secondary) tabular-nums">
                    {t('templates.itemsCount', { count: items.length })}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
                {items.map((product) => {
                  const qty = getProductQty(product.id);
                  const numericPrice = parseNumericPrice(product.price);
                  const discount = getDiscountPercent(numericPrice, product.compareAtPrice);
                  const hasCustomizations = Boolean(product.customizationOptions?.length);
                  const unavailable = product.isAvailable === false;

                  return (
                    <article
                      key={product.id}
                      className={`flex items-stretch gap-3.5 rounded-2xl border border-(--color-border) bg-(--color-surface) p-3.5 sm:p-4 shadow-xs transition-colors hover:border-(--color-primary)/50 ${
                        unavailable ? 'opacity-60' : ''
                      }`}
                    >
                      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {(product.isChefChoice || product.featured) && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-(--color-primary-50) px-2.5 py-0.5 text-[11px] font-bold text-(--color-primary)">
                                <Sparkles className="h-3 w-3" aria-hidden="true" />
                                {t('templates.chefChoice')}
                              </span>
                            )}
                            {product.dietaryTags?.slice(0, 2).map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full bg-(--color-surface-subtle) px-2 py-0.5 text-[11px] font-medium text-(--color-text-secondary)"
                              >
                                {tag}
                              </span>
                            ))}
                            {product.calories ? (
                              <span className="text-[11px] font-medium text-(--color-text-muted) tabular-nums">
                                {t('templates.calories', { count: product.calories })}
                              </span>
                            ) : null}
                          </div>

                          <button
                            type="button"
                            onClick={() => onOpenProduct(product.id)}
                            className="text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded"
                          >
                            <h3
                              className="text-sm sm:text-base font-bold text-(--color-text-primary) leading-snug line-clamp-2"
                              style={{ fontFamily: 'var(--font-display)' }}
                            >
                              {product.name}
                            </h3>
                            {product.description && (
                              <p className="mt-1 text-xs sm:text-sm text-(--color-text-secondary) leading-relaxed line-clamp-2">
                                {product.description}
                              </p>
                            )}
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-(--color-border)/45">
                          <div className="flex flex-col min-w-0">
                            <span className="text-sm sm:text-base font-extrabold tabular-nums text-(--color-text-primary) whitespace-nowrap">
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
                            variant="primary"
                            pillLabel={
                              hasCustomizations ? t('templates.customizeAdd') : t('templates.add')
                            }
                            onAdd={() => addSimpleProduct(product)}
                            onDecrement={() => decrementSimpleProduct(product.id)}
                            onCustomize={() => onQuickCustomize(product)}
                          />
                        </div>
                      </div>

                      {showImages && (
                        <button
                          type="button"
                          onClick={() => onOpenProduct(product.id)}
                          className="relative h-24 w-24 sm:h-28 sm:w-28 shrink-0 self-start overflow-hidden rounded-xl bg-(--color-surface-subtle) border border-(--color-border)/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
                        >
                          {product.image ? (
                            <Image
                              src={product.image}
                              alt={product.name}
                              fill
                              sizes="(max-width: 640px) 96px, 112px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-(--color-text-muted)">
                              <Utensils className="h-6 w-6" aria-hidden="true" />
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
