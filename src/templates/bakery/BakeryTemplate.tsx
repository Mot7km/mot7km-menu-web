'use client';

import { useState } from 'react';
import Image from 'next/image';
import { CakeSlice, Clock } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { formatCurrencyPrice, parseNumericPrice } from '@/data/menu';
import { ProductSectionSkeleton } from '@/components/skeletons';
import type { TemplateViewProps } from '@/templates/types';
import { TemplateCategoryBar } from '@/templates/shared/TemplateCategoryBar';
import { TemplateEmptyState } from '@/templates/shared/TemplateEmptyState';
import { getEffectiveVariants } from '@/templates/shared/templateHelpers';
import { useTemplateCart } from '@/templates/shared/useTemplateCart';

export function BakeryTemplate({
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
  const locale = useLocale();
  const { getProductQty, getVariantQty, addSimpleProduct, addVariantProduct } = useTemplateCart();
  const [selectedUnitByProduct, setSelectedUnitByProduct] = useState<Record<string, string>>({});
  const unitKey = t('templates.unitLabel');

  if (loading && !filteredProducts.length) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <ProductSectionSkeleton count={4} layout="grid" />
      </div>
    );
  }

  const heroProduct = filteredProducts.find((p) => p.featured) ?? filteredProducts[0];
  const restProducts = heroProduct
    ? filteredProducts.filter((p) => p.id !== heroProduct.id)
    : [];

  const renderCard = (product: (typeof filteredProducts)[number], isHero: boolean) => {
    const variants = getEffectiveVariants(product, locale);
    const selectedId =
      selectedUnitByProduct[product.id] ??
      variants.find((v) => v.isDefault)?.id ??
      variants[0]?.id;
    const activeVariant = variants.find((v) => v.id === selectedId) ?? variants[0];
    const displayPrice = activeVariant
      ? activeVariant.price
      : parseNumericPrice(product.price);
    const qty = activeVariant
      ? getVariantQty(product.id, unitKey, activeVariant.displayLabel)
      : getProductQty(product.id);
    const hasCustomizations = Boolean(product.customizationOptions?.length);
    const unavailable = product.isAvailable === false;
    const showPreorder = options.showPreorderNotice !== false;

    return (
      <article
        key={product.id}
        className={`overflow-hidden rounded-3xl border border-(--color-border) bg-(--color-surface) shadow-xs ${
          unavailable ? 'opacity-60' : ''
        }`}
      >
        <button
          type="button"
          onClick={() => onOpenProduct(product.id)}
          className={`relative block w-full overflow-hidden bg-(--color-surface-subtle) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--color-primary) ${
            isHero ? 'aspect-[16/10]' : 'aspect-[16/10] sm:aspect-[4/3]'
          }`}
        >
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes={isHero ? '(max-width: 768px) 100vw, 896px' : '(max-width: 768px) 100vw, 440px'}
              className="object-cover transition-transform duration-500 hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-(--color-text-muted)">
              <CakeSlice className="h-10 w-10" aria-hidden="true" />
            </div>
          )}

          {showPreorder && (
            <span className="absolute top-3 inset-s-3 inline-flex items-center gap-1.5 rounded-full bg-(--color-surface)/92 px-3 py-1 text-xs font-semibold text-(--color-text-primary) backdrop-blur-sm">
              <Clock className="h-3.5 w-3.5 text-(--color-primary)" aria-hidden="true" />
              {product.leadTimeHours && product.leadTimeHours > 0
                ? t('templates.preorderNotice', { hours: product.leadTimeHours })
                : t('templates.readyToday')}
            </span>
          )}
        </button>

        <div className="space-y-3 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <button
              type="button"
              onClick={() => onOpenProduct(product.id)}
              className="min-w-0 flex-1 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded"
            >
              <h3
                className={`${
                  isHero ? 'text-lg sm:text-xl' : 'text-base'
                } font-bold text-(--color-text-primary)`}
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {product.name}
              </h3>
              {(product.servingInfo || product.description) && (
                <p className="mt-1 text-xs sm:text-sm text-(--color-text-secondary) line-clamp-2">
                  {product.servingInfo ? `${product.servingInfo} • ` : ''}
                  {product.description}
                </p>
              )}
            </button>

            <span className="shrink-0 text-base font-extrabold tabular-nums text-(--color-primary)">
              {displayPrice > 0
                ? formatCurrencyPrice(displayPrice, currencyLabel)
                : t('productPage.noPrice')}
            </span>
          </div>

          {variants.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {variants.map((variant) => {
                const active = activeVariant?.id === variant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setSelectedUnitByProduct((prev) => ({
                        ...prev,
                        [product.id]: variant.id,
                      }))
                    }
                    className={`min-h-10 rounded-xl border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) ${
                      active
                        ? 'border-(--color-primary) bg-(--color-primary-50) text-(--color-primary)'
                        : 'border-(--color-border) bg-(--color-surface-subtle) text-(--color-text-secondary) hover:text-(--color-text-primary)'
                    }`}
                  >
                    {variant.displayLabel}
                  </button>
                );
              })}
            </div>
          )}

          {!unavailable && (
            <button
              type="button"
              onClick={() => {
                if (activeVariant) addVariantProduct(product, unitKey, activeVariant);
                else if (hasCustomizations) onQuickCustomize(product);
                else addSimpleProduct(product);
              }}
              className="min-h-11 w-full rounded-xl bg-(--color-primary) px-4 text-sm font-bold text-(--color-on-primary) transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) focus-visible:ring-offset-2"
            >
              {qty > 0
                ? t('templates.inCart', { count: qty })
                : t('templates.addWithPrice', {
                    price: formatCurrencyPrice(displayPrice, currencyLabel),
                  })}
            </button>
          )}
        </div>
      </article>
    );
  };

  return (
    <section id="menu-products" className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 space-y-5">
      {categories.length > 0 && (
        <div className="sticky top-0 z-20 -mx-4 px-4 sm:-mx-6 sm:px-6 py-2 bg-(--color-background)/94 backdrop-blur-xl border-b border-(--color-border)/60">
          <TemplateCategoryBar
            categories={categories}
            activeCategory={activeCategory}
            onSelectCategory={onSelectCategory}
          />
        </div>
      )}

      {!heroProduct ? (
        <TemplateEmptyState />
      ) : (
        <div className="space-y-4">
          {renderCard(heroProduct, true)}
          {restProducts.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {restProducts.map((product) => renderCard(product, false))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
