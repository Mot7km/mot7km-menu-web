'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import Categories from '@/components/features/PromotionalCategories';
import ListContainer from '@/components/common/ListContainer';
import SearchBar from '@/components/common/SearchBar';
import { PromotionalCarousel } from '@/components/features/PromotionalCarousel';
import { CarouselSkeleton, CategoriesSkeleton } from '@/components/skeletons';
import type { TemplateViewProps } from '@/templates/types';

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

  const sections = useMemo(
    () => [
      {
        type: 'products' as const,
        title: t('home.exploreItems'),
        data: filteredProducts,
        initialCount: 8,
        loadMoreCount: 4,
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
        <section className="relative w-full pt-6 pb-4 sm:pt-8 sm:pb-6">
          {sliderHeader && (
            <div className="mx-auto max-w-5xl md:max-w-6xl px-4 sm:px-6 lg:px-8">
              <h2
                className="accent-line mb-4 text-xl sm:text-3xl font-bold text-(--color-text-primary)"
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
        className={`relative w-full px-4 pb-8 sm:px-6 lg:px-8 ${!hasPromos && !loading ? 'pt-6 sm:pt-8' : ''}`}
      >
        <div className="mx-auto max-w-5xl md:max-w-6xl">
          <div className="relative">
            {categories.length > 0 ? (
              <div
                className="sticky top-0 z-30 bg-(--color-background)/92 backdrop-blur-xl border-b border-(--color-border)/50 pb-1 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 mb-5"
                style={{ minHeight: '116px' }}
              >
                <SearchBar value={searchQuery} onChange={onSearchChange} />
                <div className="flex w-full justify-center pb-2 min-h-20.5 items-center">
                  <Categories
                    categories={categories}
                    activeCategory={activeCategory}
                    onSelectCategory={onSelectCategory}
                  />
                </div>
              </div>
            ) : loading ? (
              <CategoriesSkeleton />
            ) : null}

            <ListContainer sections={sections} loading={loading} />
          </div>
        </div>
      </section>
    </div>
  );
}
