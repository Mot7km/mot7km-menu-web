'use client';

import { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { PageShell } from '@/components/layouts/PageShell';
import { useStore } from '@/store/storeHooks';
import { useBusinessRoute } from '@/hooks/useLocale';
import { useUrlSearchParam } from '@/hooks/useClientSnapshot';
import { MenuNotFound } from '@/components/common/MenuNotFound';
import { QuickCustomizeModal } from '@/components/cart/QuickCustomizeModal';
import type { PromoCardData } from '@/data/menupromo';
import type { Product } from '@/data/menu';
import { trackSessionMenuScan } from '@/lib/analytics';
import { mergeTemplateOptions, resolveMenuTemplate } from '@/templates/registry';
import { MenuActionsContext } from '@/templates/shared/MenuActionsContext';

export interface MenuPageProps {
  previewMode?: boolean;
}

export function MenuPage({ previewMode = false }: MenuPageProps = {}) {
  const t = useTranslations();
  const router = useRouter();
  const { getPath } = useBusinessRoute();
  const previewTemplateParam = useUrlSearchParam('previewTemplate');
  const {
    tenantId,
    businessName,
    identity,
    brandingFooter,
    activeBranchId,
    products: storeProducts,
    categories: apiCategories,
    promoCards,
    loading,
    storeNotFound,
    sliderHeader,
    currencyLabel,
  } = useStore();
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [customizeState, setCustomizeState] = useState<{
    product: Product;
    initialVariantId?: string;
  } | null>(null);
  const deferredSearchQuery = useDeferredValue(searchQuery);

  // P2: Session-deduplicated menu_scan / table_scan analytics
  useEffect(() => {
    if (previewMode || typeof window === 'undefined' || !businessName) return;
    const params = new URLSearchParams(window.location.search);
    const tableParam = params.get('table')?.trim() || null;
    trackSessionMenuScan(tenantId || businessName, businessName, tableParam, activeBranchId);
  }, [previewMode, tenantId, businessName, activeBranchId]);

  const handleSearchChange = useCallback((val: string) => {
    setSearchQuery(val);
  }, []);

  const handleSelectCategory = useCallback((id: string) => {
    setActiveCategory(id);
  }, []);

  const handleOpenProduct = useCallback(
    (productId: string) => {
      if (previewMode) {
        const matched = storeProducts.find((p) => String(p.id) === String(productId));
        if (matched) setCustomizeState({ product: matched });
        return;
      }
      router.push(getPath(productId));
    },
    [previewMode, storeProducts, getPath, router]
  );

  const handleQuickCustomize = useCallback(
    (product: Product, initialVariantId?: string) => {
      setCustomizeState({ product, initialVariantId });
    },
    []
  );

  const categories = useMemo(() => {
    if (!apiCategories?.length) return [];

    return [
      {
        id: 'All',
        label: t('common.all'),
        image: '',
      },
      ...apiCategories.map((category) => ({
        id: category.categoryName || category.category_Name || category.name || String(category.id),
        label: category.categoryName || category.category_Name || category.name || String(category.id),
        image: category.categoryImageUrl || category.imageUrl || '',
      })),
    ];
  }, [apiCategories, t]);

  const handleSelectLinkedItem = useCallback(
    (card: PromoCardData) => {
      const li = card.linkedItem;
      const productId =
        card.linkedProductId ??
        (typeof li === 'object' && li
          ? li.productId ?? (li.type === 'product' ? li.id : null)
          : null);

      if (productId !== null && productId !== undefined && String(productId).trim() !== '') {
        if (previewMode) {
          const matched = storeProducts.find((p) => String(p.id) === String(productId));
          if (matched) setCustomizeState({ product: matched });
          return;
        }
        router.push(getPath(String(productId)));
        return;
      }

      const categoryName =
        card.linkedCategoryName ??
        (typeof li === 'object' && li ? li.categoryName : null);
      const categoryId =
        card.linkedCategoryId ??
        (typeof li === 'object' && li
          ? li.categoryId ?? (li.type === 'category' ? li.id : null)
          : null);

      if (categoryName || categoryId !== null) {
        const matched = apiCategories.find(
          (cat) =>
            (categoryId !== null && String(cat.id) === String(categoryId)) ||
            (categoryName &&
              (cat.categoryName || cat.category_Name || cat.name || '').toLowerCase() ===
                categoryName.toLowerCase())
        );
        const targetCategoryId =
          matched?.categoryName ||
          matched?.category_Name ||
          matched?.name ||
          categoryName;

        if (targetCategoryId) {
          setActiveCategory(targetCategoryId);
          const el = document.getElementById('menu-products');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }

      if (typeof li === 'string' || typeof li === 'number') {
        const val = String(li).trim();
        if (val) {
          if (previewMode) {
            const matched = storeProducts.find((p) => String(p.id) === val);
            if (matched) setCustomizeState({ product: matched });
            return;
          }
          router.push(getPath(val));
        }
        return;
      }

      if (typeof li === 'object' && li?.url) {
        if (previewMode) return;
        if (li.url.startsWith('http')) {
          window.open(li.url, '_blank', 'noopener,noreferrer');
        } else {
          router.push(li.url);
        }
      }
    },
    [apiCategories, getPath, router, previewMode, storeProducts]
  );

  const normalizedQuery = deferredSearchQuery.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    return storeProducts.filter((product) => {
      const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;

      const haystack = [
        product.name,
        product.description,
        product.category,
        ...(product.ingredients ?? []),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [activeCategory, normalizedQuery, storeProducts]);

  const isFreePlan = brandingFooter?.mode === 'promo_banner';
  const templateEntry = useMemo(
    () => resolveMenuTemplate(identity?.templateId, previewTemplateParam, isFreePlan),
    [identity?.templateId, previewTemplateParam, isFreePlan]
  );
  const templateOptions = useMemo(
    () => mergeTemplateOptions(templateEntry.defaultOptions, identity?.templateOptions),
    [identity?.templateOptions, templateEntry.defaultOptions]
  );

  if (!loading && storeNotFound) return <MenuNotFound />;

  const ActiveTemplate = templateEntry.component;

  const menuActionsValue = useMemo(
    () => ({
      previewMode,
      onOpenProduct: handleOpenProduct,
      onQuickCustomize: handleQuickCustomize,
    }),
    [previewMode, handleOpenProduct, handleQuickCustomize]
  );

  return (
    <MenuActionsContext.Provider value={menuActionsValue}>
      <PageShell showHeader showFooter>
        <ActiveTemplate
          categories={categories}
          allProducts={storeProducts}
          filteredProducts={filteredProducts}
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          promoCards={promoCards}
          sliderHeader={sliderHeader}
          onSelectLinkedItem={handleSelectLinkedItem}
          loading={loading}
          currencyLabel={currencyLabel}
          options={templateOptions}
          onOpenProduct={handleOpenProduct}
          onQuickCustomize={handleQuickCustomize}
        />

        {customizeState && (
          <QuickCustomizeModal
            key={`${customizeState.product.id}-${customizeState.initialVariantId ?? 'default'}`}
            product={customizeState.product}
            initialVariantId={customizeState.initialVariantId}
            isOpen={Boolean(customizeState)}
            onClose={() => setCustomizeState(null)}
          />
        )}
      </PageShell>
    </MenuActionsContext.Provider>
  );
}
