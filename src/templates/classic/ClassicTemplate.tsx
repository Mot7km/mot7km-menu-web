'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import Categories from '@/components/features/PromotionalCategories';
import ListContainer from '@/components/common/ListContainer';
import { PromotionalCarousel } from '@/components/features/PromotionalCarousel';
import { CarouselSkeleton, CategoriesSkeleton } from '@/components/skeletons';
import type { TemplateViewProps } from '@/templates/types';
import { TemplateStickyControls } from '@/templates/shared/TemplateStickyControls';

export function ClassicTemplate({
  categories,
  filteredProducts,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  promoCards,
  sliderHeader,
  onSelectLinkedItem,
  loading,
  options,
}: TemplateViewProps) {
  const t = useTranslations();
  const showPromo = options.showPromoBanner !== false;
  const hasPromos = showPromo && Boolean(promoCards?.length);
  const hasCategoryImages = useMemo(
    () => categories.some((c) => c.id !== 'All' && Boolean(c.image?.trim())),
    [categories]
  );

  const sections = useMemo(
    () => [
      {
        type: 'products' as const,
        title: t('home.exploreItems'),
        data: filteredProducts,
        initialCount: 16,
        loadMoreCount: 8,
        showCount: true,
      },
    ],
    [filteredProducts, t]
  );

  return (
    <div className="flex flex-col items-center justify-center">
      {showPromo && loading && !hasPromos ? (
        <CarouselSkeleton />
      ) : hasPromos ? (
        <section className="relative w-full pt-5 pb-3 sm:pt-7 sm:pb-5">
          {sliderHeader && (
            <div className="mx-auto max-w-5xl md:max-w-6xl px-4 sm:px-6 lg:px-8">
              <h2
                className="accent-line mb-3.5 text-xl sm:text-2xl font-bold text-(--color-text-primary)"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {sliderHeader}
              </h2>
            </div>
          )}
          <div className="w-full">
            <PromotionalCarousel onSelectLinkedItem={onSelectLinkedItem} />
          </div>
        </section>
      ) : null}

      <section
        id="menu-products"
        className={`relative w-full px-4 pb-8 sm:px-6 lg:px-8 ${!hasPromos && !loading ? 'pt-5 sm:pt-6' : ''}`}
      >
        <div className="mx-auto max-w-5xl md:max-w-6xl space-y-4">
          {/* Show circular visual avatars above-the-fold ONLY when the store uploaded category photos */}
          {hasCategoryImages && (
            <div className="pb-1">
              <Categories
                categories={categories}
                activeCategory={activeCategory}
                onSelectCategory={onSelectCategory}
              />
            </div>
          )}

          {/* Compact 58px Sticky Pill Bar + Search (never blocks 30% of mobile/laptop height!) */}
          {categories.length > 0 ? (
            <TemplateStickyControls
              categories={categories}
              activeCategory={activeCategory}
              onSelectCategory={onSelectCategory}
              searchQuery={searchQuery}
              onSearchChange={onSearchChange}
            />
          ) : loading ? (
            <CategoriesSkeleton />
          ) : null}

          <ListContainer sections={sections} loading={loading} />
        </div>
      </section>
    </div>
  );
}
