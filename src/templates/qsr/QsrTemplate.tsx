'use client';

import Image from 'next/image';
import { Minus, Plus, SlidersHorizontal, Star, Utensils } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { formatCurrencyPrice, parseNumericPrice } from '@/data/menu';
import SearchBar from '@/components/common/SearchBar';
import { PromotionalCarousel } from '@/components/features/PromotionalCarousel';
import { ProductSectionSkeleton } from '@/components/skeletons';
import type { TemplateViewProps } from '@/templates/types';
import { TemplateCategoryBar } from '@/templates/shared/TemplateCategoryBar';
import { TemplateEmptyState } from '@/templates/shared/TemplateEmptyState';
import { getDiscountPercent } from '@/templates/shared/templateHelpers';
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

  return (
    <div className="flex flex-col">
      {showPromo && (
        <section className="w-full pt-5 pb-2">
          <PromotionalCarousel onSelectLinkedItem={onSelectLinkedItem} />
        </section>
      )}

      <section id="menu-products" className="mx-auto w-full max-w-6xl px-4 pb-8 pt-4 sm:px-6 space-y-5">
        <div className="sticky top-0 z-30 -mx-4 px-4 sm:-mx-6 sm:px-6 py-2.5 bg-(--color-background)/94 backdrop-blur-xl border-b border-(--color-border)/60 space-y-2.5">
          <SearchBar value={searchQuery} onChange={onSearchChange} />
          <TemplateCategoryBar
            categories={categories}
            activeCategory={activeCategory}
            onSelectCategory={onSelectCategory}
          />
        </div>

        {loading && !filteredProducts.length ? (
          <ProductSectionSkeleton count={8} layout="grid" />
        ) : filteredProducts.length === 0 ? (
          <TemplateEmptyState />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {filteredProducts.map((product) => {
              const qty = getProductQty(product.id);
              const numericPrice = parseNumericPrice(product.price);
              const discount = getDiscountPercent(numericPrice, product.compareAtPrice);
              const hasCustomizations = Boolean(product.customizationOptions?.length);
              const unavailable = product.isAvailable === false;
              const ratingNum = Number(product.rating);

              return (
                <article
                  key={product.id}
                  className={`flex flex-col overflow-hidden rounded-2xl border border-(--color-border) bg-(--color-surface) shadow-sm transition-shadow hover:shadow-md ${
                    unavailable ? 'opacity-60' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product.id)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-(--color-surface-subtle) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--color-primary)"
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
                        <Utensils className="h-7 w-7" aria-hidden="true" />
                      </div>
                    )}

                    {discount !== null && (
                      <span className="absolute top-2 inset-s-2 rounded-full bg-(--color-danger) px-2.5 py-0.5 text-xs font-bold text-white shadow-sm">
                        {t('templates.saleOff', { percent: discount })}
                      </span>
                    )}

                    {ratingNum > 0 && (
                      <span className="absolute bottom-2 inset-e-2 inline-flex items-center gap-1 rounded-lg bg-(--color-surface)/92 px-2 py-0.5 text-xs font-bold text-(--color-text-primary) backdrop-blur-sm">
                        <Star className="h-3 w-3 fill-(--color-warning) text-(--color-warning)" aria-hidden="true" />
                        <span className="tabular-nums">{product.rating}</span>
                      </span>
                    )}
                  </button>

                  <div className="flex flex-1 flex-col justify-between gap-2.5 p-3">
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product.id)}
                      className="text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded-md"
                    >
                      <h3 className="text-sm font-bold text-(--color-text-primary) line-clamp-1">
                        {product.name}
                      </h3>
                      {product.description && (
                        <p className="mt-0.5 text-xs text-(--color-text-secondary) line-clamp-2 leading-snug">
                          {product.description}
                        </p>
                      )}
                    </button>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-col">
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

                        {unavailable ? (
                          <span className="text-xs font-semibold text-(--color-text-secondary)">
                            {t('templates.unavailable')}
                          </span>
                        ) : qty > 0 && !hasCustomizations ? (
                          <div className="inline-flex items-center rounded-xl bg-(--color-primary) text-(--color-on-primary)">
                            <button
                              type="button"
                              aria-label={t('cart.decreaseQuantity')}
                              onClick={() => decrementSimpleProduct(product.id)}
                              className="flex h-10 w-8 items-center justify-center rounded-s-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span className="min-w-5 text-center text-xs font-bold tabular-nums">{qty}</span>
                            <button
                              type="button"
                              aria-label={t('cart.increaseQuantity')}
                              onClick={() => addSimpleProduct(product)}
                              className="flex h-10 w-8 items-center justify-center rounded-e-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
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
                            className="flex h-10 min-w-10 items-center justify-center rounded-xl bg-(--color-primary) px-2.5 text-sm font-bold text-(--color-on-primary) transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) focus-visible:ring-offset-2"
                          >
                            {qty > 0 ? qty : <Plus className="h-4 w-4" aria-hidden="true" />}
                          </button>
                        )}
                      </div>

                      {hasCustomizations && !unavailable && (
                        <button
                          type="button"
                          onClick={() => onQuickCustomize(product)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-(--color-primary) hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded"
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t('templates.quickCustomize')}</span>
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
    </div>
  );
}
