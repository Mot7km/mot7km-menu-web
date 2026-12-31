'use client';

import { useState, memo } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { LayoutGrid, LayoutList, PackageOpen } from 'lucide-react';
import { Product } from '@/data/menu';
import { GridProductCard } from '@/components/features/ProductCards/GridProductCard';
import { HorizontalProductCard } from '@/components/features/ProductCards/HorizontalProductCard';
import { ViewMoreButton, ThatsIt } from '@/components/ui/ViewMore';
import { ProductSectionSkeleton } from '@/components/skeletons';

interface ProductSectionProps {
  title?: string;
  products: Product[];
  initialCount?: number;
  loadMoreCount?: number;
  showCount?: boolean;
  loading?: boolean;
}

function ProductSection({
  title,
  products,
  initialCount = 4,
  loadMoreCount = 4,
  showCount = true,
  loading = false,
}: ProductSectionProps) {
  const t = useTranslations();
  const isRTL = useLocale() === 'ar';
  const [prevProducts, setPrevProducts] = useState(products);
  const [visibleCount, setVisibleCount] = useState(initialCount);
  const [layout, setLayout] = useState<'grid' | 'horizontal'>('grid');

  if (products !== prevProducts) {
    setPrevProducts(products);
    setVisibleCount(initialCount);
  }

  const hasMore = visibleCount < products.length;
  const visibleItems = products.slice(0, visibleCount);

  const sectionTitle = title || t('productList.menu');

  if (loading) {
    return <ProductSectionSkeleton count={initialCount || 8} layout={layout} />;
  }

  const handleLoadMore = () => {
    setVisibleCount(Math.min(visibleCount + loadMoreCount, products.length));
  };

  // Empty state
  if (!products.length) {
    return (
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col gap-6">
          <h2
            className="accent-line font-bold text-xl sm:text-3xl leading-8 text-(--color-text-primary)"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {sectionTitle}
          </h2>

          <div
            role="status"
            aria-live="polite"
            className="relative overflow-hidden rounded-3xl border border-dashed border-(--color-border) bg-(--color-surface) px-6 py-14 text-center shadow-sm"
          >
            {/* Soft decorative gradient */}
            <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-(--color-primary)/5 via-transparent to-transparent" />

            <div className="relative">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-(--color-primary)/10 text-(--color-primary) ring-1 ring-(--color-primary)/20">
                <PackageOpen className="h-8 w-8" aria-hidden="true" />
              </div>

              <h3 className="text-lg font-semibold text-(--color-text-primary)">
                {t('productList.empty') || 'No products available'}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm text-(--color-text-muted)">
                {t('productList.emptyDescription') ||
                  'Try adjusting your filters or check back later.'}
              </p>

              <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-(--color-border) bg-(--color-surface) px-3 py-1.5 text-xs font-medium text-(--color-text-muted)">
                <span className="h-1.5 w-1.5 rounded-full bg-(--color-primary)" />
                {t('productList.emptyHint') || 'New items are added regularly'}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-6 w-full max-w-7xl mx-auto px-4 sm:px-6">
      {/* Header – title + controls on same row on large screens */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2">
        <h2
          className="accent-line font-bold text-2xl leading-8 text-(--color-text-primary)"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {sectionTitle}
        </h2>

        {/* Controls (count + toggle) – aligned right on mobile, inline on large */}
        <div className="flex items-center gap-3 justify-end">
          {showCount && (
            <span className="badge-count">
              {t('productList.countOf', { count: visibleItems.length, total: products.length })}
            </span>
          )}

          {/* Layout Toggle */}
          <div className="flex items-center rounded-full p-0.5 border border-(--color-border) bg-(--color-surface) shadow-sm">
            <button
              type="button"
              onClick={() => setLayout('grid')}
              aria-pressed={layout === 'grid'}
              className={`focus-ring inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-200 cursor-pointer ${layout === 'grid'
                  ? 'bg-(--color-primary) text-(--color-text-on-primary) shadow-(--shadow-glow)'
                  : 'text-(--color-text-secondary) hover:text-(--color-primary) hover:bg-(--color-primary)/10'
                }`}
              aria-label={isRTL ? 'عرض شبكي' : 'Grid view'}
              title={isRTL ? 'عرض شبكي' : 'Grid view'}
            >
              <LayoutGrid size={18} />
            </button>
            <button
              type="button"
              onClick={() => setLayout('horizontal')}
              aria-pressed={layout === 'horizontal'}
              className={`focus-ring inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-200 cursor-pointer ${layout === 'horizontal'
                  ? 'bg-(--color-primary) text-(--color-text-on-primary) shadow-(--shadow-glow)'
                  : 'text-(--color-text-secondary) hover:text-(--color-primary) hover:bg-(--color-primary)/10'
                }`}
              aria-label={isRTL ? 'عرض أفقي' : 'Horizontal list view'}
              title={isRTL ? 'عرض أفقي' : 'Horizontal list view'}
            >
              <LayoutList size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Cards Grid */}
      <div
        className={`grid gap-3.5 sm:gap-4 justify-items-center ${layout === 'grid'
            ? 'grid-cols-1 min-[340px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
            : 'grid-cols-1 lg:grid-cols-2'
          }`}
      >
        {visibleItems.map((product, index) => (
          <div
            key={product.id}
            className="w-full"
          >
            {layout === 'grid' ? (
              <GridProductCard product={product} priority={index < 2} />
            ) : (
              <HorizontalProductCard product={product} priority={index < 2} />
            )}
          </div>
        ))}
      </div>

      {/* View More / ThatsIt */}
      <div className="flex flex-col items-center gap-3 pt-2">
        <ViewMoreButton
          onClick={handleLoadMore}
          hasMore={hasMore}
          label={t('productList.viewMore')}
          variant={0}
        />
        {!hasMore && products.length > 0 && <ThatsIt />}
      </div>
    </section>
  );
}

export default memo(ProductSection);