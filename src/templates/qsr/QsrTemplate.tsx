'use client';

import { useMemo } from 'react';
import Image from 'next/image';
import { Flame, Star, Utensils } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { formatCurrencyPrice, parseNumericPrice } from '@/data/menu';
import { PromotionalCarousel } from '@/components/features/PromotionalCarousel';
import { ProductSectionSkeleton } from '@/components/skeletons';
import type { TemplateViewProps } from '@/templates/types';
import { TemplateEmptyState } from '@/templates/shared/TemplateEmptyState';
import { TemplateQuantityControl } from '@/templates/shared/TemplateQuantityControl';
import { TemplateStickyControls } from '@/templates/shared/TemplateStickyControls';
import { getDiscountPercent, groupProductsByCategory } from '@/templates/shared/templateHelpers';
import { useTemplateCart } from '@/templates/shared/useTemplateCart';

export function QsrTemplate({
  categories,
  filteredProducts,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  promoCards,
  onSelectLinkedItem,
  loading,
  currencyLabel,
  options,
  onOpenProduct,
  onQuickCustomize,
}: TemplateViewProps) {
  const t = useTranslations();
  const { getProductQty, addSimpleProduct, decrementSimpleProduct } = useTemplateCart();
  const showPromo = options.showPromoBanner !== false && promoCards.length > 0;

  const groups = useMemo(
    () => groupProductsByCategory(filteredProducts, t('productPage.noCategory')),
    [filteredProducts, t]
  );

  const showGroupHeaders = activeCategory === 'All' && groups.length > 1;

  const renderQsrCard = (product: (typeof filteredProducts)[number]) => {
    const qty = getProductQty(product.id);
    const numericPrice = parseNumericPrice(product.price);
    const discount = getDiscountPercent(numericPrice, product.compareAtPrice);
    const hasCustomizations = Boolean(product.customizationOptions?.length);
    const unavailable = product.isAvailable === false;
    const ratingNum = Number(product.rating);

    return (
      <article
        key={product.id}
        className={`group flex flex-col overflow-hidden rounded-2xl border border-(--color-border) bg-(--color-surface) shadow-xs transition-all duration-200 hover:border-(--color-primary)/55 hover:shadow-md ${
          unavailable ? 'opacity-60' : ''
        }`}
      >
        <button
          type="button"
          onClick={() => onOpenProduct(product.id)}
          className="relative aspect-[4/3] w-full overflow-hidden bg-(--color-surface-subtle) cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--color-primary)"
        >
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 349px) 92vw, (max-width: 767px) 46vw, (max-width: 1023px) 31vw, 265px"
              className="object-cover transition-transform duration-300 md:group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-(--color-text-muted)">
              <Utensils className="h-7 w-7" aria-hidden="true" />
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-black/15" />

          <div className="absolute top-2 inset-s-2 flex flex-wrap items-center gap-1 max-w-[78%]">
            {discount !== null ? (
              <span className="rounded-md bg-(--color-sale-bg) px-2 py-0.5 text-[11px] font-extrabold text-(--color-sale-text) shadow-sm">
                {t('templates.saleOff', { percent: discount })}
              </span>
            ) : product.featured ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-(--color-primary) px-2 py-0.5 text-[10px] font-extrabold text-(--color-on-primary) shadow-sm">
                <Flame className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{t('home.bestSeller')}</span>
              </span>
            ) : null}
          </div>

          {ratingNum > 0 && (
            <span className="absolute bottom-2 inset-e-2 inline-flex items-center gap-1 rounded-md bg-black/68 px-2 py-0.5 text-[11px] font-bold text-white backdrop-blur-md">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden="true" />
              <span className="tabular-nums">{product.rating}</span>
            </span>
          )}
        </button>

        {/* Uniform Vertical Anatomy — Pixel-Aligned Price & Full-Width CTA Across Every Sibling Card */}
        <div className="flex flex-1 flex-col justify-between gap-2.5 p-3">
          <button
            type="button"
            onClick={() => onOpenProduct(product.id)}
            className="text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded-md"
          >
            <h3 className="text-sm font-extrabold text-(--color-text-primary) line-clamp-2 leading-snug">
              {product.name}
            </h3>
            {product.description && (
              <p className="mt-1 text-xs text-(--color-text-secondary) line-clamp-2 leading-snug">
                {product.description}
              </p>
            )}
          </button>

          <div className="mt-auto space-y-2 pt-2 border-t border-(--color-border)/50">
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
              variant="primary"
              fullWidth
              pillLabel={hasCustomizations ? t('templates.customizeAdd') : t('templates.add')}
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
    <div className="flex flex-col">
      {showPromo && (
        <section className="w-full pt-4 pb-1">
          <PromotionalCarousel onSelectLinkedItem={onSelectLinkedItem} />
        </section>
      )}

      <section id="menu-products" className="mx-auto w-full max-w-6xl px-4 pb-8 pt-4 sm:px-6 space-y-5">
        <TemplateStickyControls
          categories={categories}
          activeCategory={activeCategory}
          onSelectCategory={onSelectCategory}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
        />

        {loading && !filteredProducts.length ? (
          <ProductSectionSkeleton count={8} layout="grid" />
        ) : filteredProducts.length === 0 ? (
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
                  <span className="rounded-full bg-(--color-surface-subtle) px-2.5 py-0.5 text-xs font-bold text-(--color-text-secondary) tabular-nums">
                    {t('templates.itemsCount', { count: items.length })}
                  </span>
                </div>
                <div className="grid grid-cols-1 min-[340px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                  {items.map(renderQsrCard)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 min-[340px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {filteredProducts.map(renderQsrCard)}
          </div>
        )}
      </section>
    </div>
  );
}
