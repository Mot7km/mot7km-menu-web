'use client';

import Image from 'next/image';
import { Minus, Plus, Utensils } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { formatCurrencyPrice, parseNumericPrice } from '@/data/menu';
import { ProductSectionSkeleton } from '@/components/skeletons';
import type { TemplateViewProps } from '@/templates/types';
import { TemplateCategoryBar } from '@/templates/shared/TemplateCategoryBar';
import { TemplateEmptyState } from '@/templates/shared/TemplateEmptyState';
import { useTemplateCart } from '@/templates/shared/useTemplateCart';

export function FreeGridTemplate({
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

  if (loading && !filteredProducts.length) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        <ProductSectionSkeleton count={8} layout="grid" />
      </div>
    );
  }

  return (
    <section id="menu-products" className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 space-y-5">
      {categories.length > 0 && (
        <div className="sticky top-0 z-20 -mx-4 px-4 sm:-mx-6 sm:px-6 py-2 bg-(--color-background)/95 backdrop-blur-md border-b border-(--color-border)/60">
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
            const qty = getProductQty(product.id);
            const numericPrice = parseNumericPrice(product.price);
            const hasCustomizations = Boolean(product.customizationOptions?.length);
            const unavailable = product.isAvailable === false;

            return (
              <article
                key={product.id}
                className={`flex flex-col overflow-hidden rounded-2xl border border-(--color-border) bg-(--color-surface) transition-colors hover:border-(--color-primary)/50 ${
                  unavailable ? 'opacity-60' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => onOpenProduct(product.id)}
                  className="relative aspect-square w-full overflow-hidden bg-(--color-surface-subtle) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--color-primary)"
                >
                  {product.image ? (
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-(--color-text-muted)">
                      <Utensils className="h-7 w-7" aria-hidden="true" />
                    </div>
                  )}
                </button>

                <div className="flex flex-1 flex-col justify-between gap-2.5 p-3">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product.id)}
                    className="text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded-md"
                  >
                    <h3 className="text-sm font-bold text-(--color-text-primary) line-clamp-2 leading-snug">
                      {product.name}
                    </h3>
                  </button>

                  <div className="flex items-center justify-between gap-2">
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
                      <div className="inline-flex items-center rounded-xl bg-(--color-primary) text-(--color-on-primary)">
                        <button
                          type="button"
                          aria-label={t('cart.decreaseQuantity')}
                          onClick={() => decrementSimpleProduct(product.id)}
                          className="flex h-9 w-8 items-center justify-center rounded-s-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-4 text-center text-xs font-bold tabular-nums">{qty}</span>
                        <button
                          type="button"
                          aria-label={t('cart.increaseQuantity')}
                          onClick={() => addSimpleProduct(product)}
                          className="flex h-9 w-8 items-center justify-center rounded-e-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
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
                        className="flex h-10 min-w-10 items-center justify-center rounded-xl border border-(--color-border) bg-(--color-surface-subtle) px-2 text-sm font-bold text-(--color-text-primary) transition-colors hover:border-(--color-primary) hover:bg-(--color-primary) hover:text-(--color-on-primary) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
                      >
                        {qty > 0 ? qty : <Plus className="h-4 w-4" aria-hidden="true" />}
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
