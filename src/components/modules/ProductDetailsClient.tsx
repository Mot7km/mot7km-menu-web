'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import { CustomizationOptions } from '@/components/features/CustomizationOptions';
import ListContainer from '@/components/common/ListContainer';
import { ArrowLeft, Sparkles, Star } from 'lucide-react';
import { useAddToCart } from '@/store/hooks';
import { AddToCartBar } from '@/components/cart/AddToCartBar';
import { ViralPromoBanner } from '@/components/layouts/ViralPromoBanner';
import { useStore, normalizeProductCustomizations } from '@/store/storeHooks';
import { ProductDetailsSkeleton } from '@/components/skeletons';
import { useBusinessRoute } from '@/hooks/useLocale';
import { trackMenuEvent } from '@/lib/analytics';

import { skipToken } from '@reduxjs/toolkit/query';
import {
  useGetProductDetailsQuery,
  useGetProductReviewsQuery,
} from '@/store/menuApi';
import { webMenuApi } from '@/lib/api/menuApi';
import { parseNumericPrice, type Product, type Review } from '@/data/menu';

interface ProductDetailsClientProps {
  id: string;
}

export function ProductDetailsClient({ id }: ProductDetailsClientProps) {
  const t = useTranslations();
  const locale = useLocale();
  const isRTL = locale === 'ar';
  const addToCart = useAddToCart();
  const {
    tenantId,
    activeBranchId,
    products: storeProducts,
    loading,
    businessName,
    brandingFooter,
    refresh,
  } = useStore();
  const { getPath } = useBusinessRoute();

  const [selections, setSelections] = useState<Record<string, string>>({});
  const [extraTotal, setExtraTotal] = useState<number>(0);
  const [quantity, setQuantity] = useState(1);

  const baseProduct = useMemo(
    () => storeProducts.find((p) => String(p.id) === String(id)),
    [storeProducts, id]
  );

  // RTK Query — increments view counter and fetches fresh product details & reviews
  const productQueryArg =
    businessName && !isNaN(Number(id))
      ? { businessName, productId: Number(id) }
      : skipToken;

  const { data: productDetails } = useGetProductDetailsQuery(productQueryArg);
  const { data: apiReviews } = useGetProductReviewsQuery(productQueryArg);

  // P2: Track product_view event once per product mount
  const trackedProductRef = useRef<string | null>(null);
  useEffect(() => {
    if (!businessName || !id) return;
    if (trackedProductRef.current === `${businessName}:${id}`) return;
    trackedProductRef.current = `${businessName}:${id}`;

    trackMenuEvent(tenantId || businessName, {
      eventType: 'product_view',
      businessName,
      productId: id,
      branchId: activeBranchId ?? undefined,
    });
  }, [tenantId, businessName, id, activeBranchId]);

  const product = useMemo<Product | undefined>(() => {
    if (!baseProduct && !productDetails) return undefined;

    const detailIngredients = productDetails?.ingredients?.map((ing) =>
      typeof ing === 'string' ? ing : ing.name
    );

    const normalizedCustomizations = normalizeProductCustomizations(
      productDetails?.customizationOptions,
      productDetails?.customizations
    );

    return {
      id,
      name: productDetails?.productName || baseProduct?.name || '',
      description: productDetails?.description || baseProduct?.description || '',
      price:
        productDetails?.price !== undefined && productDetails.price !== null
          ? String(productDetails.price)
          : baseProduct?.price || '',
      rating: baseProduct?.rating || '',
      image: productDetails?.productImageUrl || baseProduct?.image || '',
      featured: Boolean(baseProduct?.featured),
      isAvailable: productDetails?.isAvailable !== false && baseProduct?.isAvailable !== false,
      category: productDetails?.categoryName || baseProduct?.category || '',
      ingredients: detailIngredients || baseProduct?.ingredients || [],
      customizationOptions:
        normalizedCustomizations.length > 0
          ? normalizedCustomizations
          : baseProduct?.customizationOptions || [],
      reviews: baseProduct?.reviews || [],
    };
  }, [baseProduct, productDetails, id]);

  const reviews = useMemo<Review[]>(() => {
    if (apiReviews && apiReviews.length > 0) {
      return apiReviews.map((r) => ({
        reviewer: r.nameCustomer || 'Customer',
        date: r.createdAt || '',
        rating: r.rating || 5,
        comment: r.content || '',
      }));
    }
    return product?.reviews || [];
  }, [apiReviews, product?.reviews]);

  const [pendingReviews, setPendingReviews] = useState<Review[]>([]);
  const allReviews = useMemo(
    () => [...pendingReviews, ...reviews],
    [pendingReviews, reviews]
  );

  const handleAsyncReviewSubmit = useCallback(
    async (data: { reviewer: string; rating: number; comment: string }) => {
      const numericProductId = Number(id);
      if (businessName && !isNaN(numericProductId)) {
        const response = await webMenuApi.postProductReview(
          businessName,
          numericProductId,
          {
            rating: data.rating,
            nameCustomer: data.reviewer,
            content: data.comment,
          }
        );

        if (response) {
          const newReview: Review = {
            reviewer: response.nameCustomer || data.reviewer || 'Anonymous',
            rating: response.rating ?? data.rating,
            comment: response.content || data.comment,
            date: response.createdAt || new Date().toISOString(),
          };
          setPendingReviews((prev) => [newReview, ...prev]);
          refresh?.();
          return newReview;
        }
      }

      const fallbackReview: Review = {
        reviewer: data.reviewer || 'Anonymous',
        rating: data.rating,
        comment: data.comment,
        date: new Date().toISOString(),
      };
      setPendingReviews((prev) => [fallbackReview, ...prev]);
      return fallbackReview;
    },
    [id, businessName, refresh]
  );

  const reviewSections = useMemo(
    () => [
      {
        type: 'reviews' as const,
        data: allReviews,
        onAsyncReviewSubmit: handleAsyncReviewSubmit,
      },
    ],
    [allReviews, handleAsyncReviewSubmit]
  );

  const averageRating = useMemo(() => {
    if (allReviews.length > 0) {
      return (
        allReviews.reduce((acc, r) => acc + (r.rating || 5), 0) /
        allReviews.length
      ).toFixed(1);
    }
    return product?.rating || '';
  }, [allReviews, product?.rating]);

  if (loading && !baseProduct) {
    return <ProductDetailsSkeleton id={id} />;
  }

  if (!product) {
    notFound();
  }

  const basePrice = parseNumericPrice(product.price);
  const hasPromoBanner = brandingFooter?.mode === 'promo_banner';

  const handleAddToCart = () => {
    if (product.isAvailable === false) return;
    addToCart(product, selections, quantity);
  };

  const heroHeight = 45;

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      {/* Background Ambient Orbs */}
      <div className="absolute top-0 inset-e-0 w-125 h-125 bg-(--color-primary)/10 blur-[100px] rounded-full pointer-events-none animate-orb-1 -z-10" />
      <div className="absolute bottom-0 inset-s-0 w-100 h-100 bg-(--color-accent)/10 blur-[80px] rounded-full pointer-events-none animate-orb-2 -z-10" />

      {/* Hero Image */}
      <div className="fixed inset-x-0 top-0 h-[45svh] sm:h-[50svh] md:h-[55svh] xl:h-[60svh] z-0 overflow-hidden">
        {product.image && (
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="100vw"
            loading="eager"
            fetchPriority="high"
            className="object-cover"
          />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-black/30" />
      </div>

      {/* Back Button */}
      <Link
        href={getPath()}
        aria-label={t('productPage.backToMenu')}
        className="focus-ring fixed top-5 inset-s-4 sm:inset-s-6 lg:inset-s-8 z-50
          inline-flex items-center justify-center w-11 h-11 sm:w-auto sm:px-4 sm:h-11
          rounded-full glass-strong shadow-lg
          text-(--color-text-primary) hover:text-(--color-primary)
          transition-transform duration-200 hover:scale-105 active:scale-95 group cursor-pointer"
        style={{ touchAction: 'manipulation', marginTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <ArrowLeft
          size={20}
          className="sm:me-2 group-hover:-translate-x-1 rtl:group-hover:translate-x-1 rtl:rotate-180 transition-transform"
        />
        <span className="hidden sm:inline font-medium text-sm">
          {t('productPage.backToMenu')}
        </span>
      </Link>

      {/* Content Sheet */}
      <div
        className={`relative z-10 w-full bg-(--color-background) rounded-t-4xl sm:rounded-t-[3rem] shadow-[0_-12px_40px_rgba(0,0,0,0.15)] pt-8 sm:pt-10 md:pt-12 px-4 sm:px-6 lg:px-8 ${
          hasPromoBanner ? 'pb-44' : 'pb-32'
        }`}
        style={{
          marginTop: `calc(${heroHeight}svh - 2rem)`,
          minHeight: `calc(100dvh - ${heroHeight}svh + 2rem)`,
        } as React.CSSProperties}
      >
        <div className="max-w-4xl mx-auto">
          <div className="card-premium p-6 sm:p-8 md:p-10 space-y-8 bg-(--color-surface)">
            {/* Header */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex-1 min-w-50">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-(--color-primary)/10 border border-(--color-primary)/20">
                      <Sparkles size={12} className="text-(--color-primary)" />
                      <span className="text-xs font-bold uppercase tracking-wider text-(--color-primary)">
                        {product.category || t('productPage.noCategory')}
                      </span>
                    </div>
                    {product.isAvailable === false && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-rose-500/15 text-rose-600 dark:text-rose-400">
                        {isRTL ? 'غير متاح حالياً' : 'Unavailable'}
                      </span>
                    )}
                  </div>
                  <h1 className="font-api text-3xl sm:text-4xl md:text-5xl font-extrabold text-(--color-text-primary) leading-tight tracking-tight">
                    {product.name}
                  </h1>
                  <div className="flex items-center gap-2 mt-3">
                    <div className="flex items-center bg-(--color-warning)/10 px-2.5 py-1 rounded-full border border-(--color-warning)/20">
                      <Star
                        size={14}
                        className="text-(--color-warning) fill-(--color-warning) me-1"
                      />
                      <span className="text-sm font-bold text-(--color-text-primary)">
                        {averageRating ||
                          product.rating ||
                          t('productPage.noRating')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Price Tag */}
                <div className="shrink-0">
                  <div className="relative group cursor-default">
                    <div className="absolute -inset-1 rounded-2xl opacity-75 blur-md bg-linear-to-br from-(--color-primary) to-(--color-accent) group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="relative px-6 py-3 bg-(--color-surface) rounded-xl border border-(--color-border) shadow-xl flex items-center justify-center">
                      <span className="gradient-text font-api font-black text-3xl md:text-4xl tracking-tight">
                        {product.price || t('productPage.noPrice')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-(--color-text-secondary) text-base md:text-lg leading-relaxed max-w-3xl">
                {product.description || t('productPage.noDescription')}
              </p>
            </div>

            <div className="section-divider-premium" />

            {/* Ingredients */}
            <div className="space-y-4">
              <h3 className="font-api font-bold text-lg sm:text-xl text-(--color-text-primary) flex items-center gap-2">
                <div className="w-1.5 h-6 rounded-full bg-(--color-primary)" />
                {t('productPage.ingredients')}
              </h3>
              {product.ingredients?.length ? (
                <div className="flex flex-wrap gap-2.5">
                  {product.ingredients.map((ing) => (
                    <span
                      key={ing}
                      className="glass-subtle px-4 py-2 rounded-full text-sm font-medium text-(--color-text-primary) shadow-sm hover:shadow-md hover:scale-105 transition-all duration-300 border-(--color-border)"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-(--color-border) px-4 py-5 text-center text-sm text-(--color-text-muted)">
                  {t('productPage.noIngredients')}
                </div>
              )}
            </div>

            {/* Customization */}
            <div className="pt-2">
              <CustomizationOptions
                product={product}
                onSelectionsChange={setSelections}
                onPriceChange={(_total, extras) => setExtraTotal(extras)}
              />
            </div>

            {/* Reviews */}
            <div className="pt-6">
              <ListContainer sections={reviewSections} />
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Add to Cart Bar */}
      <AddToCartBar
        basePrice={basePrice}
        extraTotal={extraTotal}
        quantity={quantity}
        isAvailable={product.isAvailable !== false}
        onQuantityChange={setQuantity}
        onAddToCart={handleAddToCart}
      />

      {hasPromoBanner ? <ViralPromoBanner /> : null}
    </div>
  );
}
