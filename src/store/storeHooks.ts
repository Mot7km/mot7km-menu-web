import { useEffect, useMemo, useState, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { skipToken } from '@reduxjs/toolkit/query';
import {
  useGetBusinessInfoQuery,
  useGetMenuHeaderQuery,
  useGetSlidersQuery,
  useGetCategoriesQuery,
  useGetProductsQuery,
  type CompleteStoreData,
} from './menuApi';
import { applyThemePalette } from '@/config/theme';
import { loadGoogleFont } from '@/helpers/fontLoader';
import { i18n, type Locale } from '@/config/i18n';
import { extractBusinessNameFromPath } from '@/hooks/useLocale';
import { useUrlSearchParam } from '@/hooks/useClientSnapshot';
import type {
  ApiBrandingFooter,
  ApiBranch,
  ApiBusinessIdentity,
  ApiCategory,
  ApiProduct,
  ApiSliderItem,
  ApiStoreHeader,
} from '@/lib/types/menuApi';
import type { StoreInfo, WorkingHours } from '@/data/storeInfo';
import type { CustomizationOption, Product } from '@/data/menu';
import type { PromoCardData } from '@/data/menupromo';
import { formatSocialUrl } from '@/components/icons';

const EMPTY_SLIDERS: ApiSliderItem[] = [];
const EMPTY_CATEGORIES: ApiCategory[] = [];
const EMPTY_PRODUCTS: ApiProduct[] = [];

export function parseWorkingHours(raw: unknown, fallback?: unknown): WorkingHours[] {
  if (!raw && !fallback) return [];

  const mapItem = (item: Record<string, unknown>): WorkingHours | null => {
    let dayNum: number | null = null;
    if (typeof item.dayOfWeek === 'number') {
      dayNum = item.dayOfWeek;
    } else if (typeof item.day === 'number') {
      dayNum = item.day;
    } else if (item.dayOfWeek !== undefined) {
      const parsed = Number(item.dayOfWeek);
      if (!isNaN(parsed)) dayNum = parsed;
    } else if (item.day !== undefined) {
      if (typeof item.day === 'string') {
        const daysMap: Record<string, number> = {
          sunday: 0,
          monday: 1,
          tuesday: 2,
          wednesday: 3,
          thursday: 4,
          friday: 5,
          saturday: 6,
        };
        const mapped = daysMap[item.day.toLowerCase().trim()];
        if (mapped !== undefined) dayNum = mapped;
        else {
          const parsed = Number(item.day);
          if (!isNaN(parsed)) dayNum = parsed;
        }
      } else {
        const parsed = Number(item.day);
        if (!isNaN(parsed)) dayNum = parsed;
      }
    }

    if (dayNum === null || isNaN(dayNum) || dayNum < 0 || dayNum > 6) {
      return null;
    }

    const rawOpen = String(item.openTime ?? item.open ?? '').trim();
    const rawClose = String(item.closeTime ?? item.close ?? '').trim();

    const open = rawOpen.split(':').slice(0, 2).join(':');
    const close = rawClose.split(':').slice(0, 2).join(':');

    const isClosed =
      item.isClosed === true ||
      item.isOpen === false ||
      (!rawOpen && !rawClose);

    const dayName = typeof item.dayName === 'string' ? item.dayName : undefined;

    return {
      day: dayNum,
      open,
      close,
      isClosed,
      dayName,
    };
  };

  const tryParse = (val: unknown): WorkingHours[] => {
    if (!val) return [];

    if (typeof val === 'string') {
      try {
        const parsed = JSON.parse(val);
        return tryParse(parsed);
      } catch {
        return [];
      }
    }

    if (Array.isArray(val)) {
      return val
        .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
        .map(mapItem)
        .filter((item): item is WorkingHours => item !== null);
    }

    if (typeof val === 'object') {
      const obj = val as Record<string, unknown>;

      if (Array.isArray(obj.days)) {
        const parsed = tryParse(obj.days);
        if (parsed.length > 0) return parsed;
      }

      if (Array.isArray(obj.openClosedTimes)) {
        const parsed = tryParse(obj.openClosedTimes);
        if (parsed.length > 0) return parsed;
      }

      if ('open' in obj || 'openTime' in obj) {
        const single = mapItem(obj);
        if (single) return [single];
      }

      const values = Object.values(obj);
      if (values.length > 0 && typeof values[0] === 'object' && values[0] !== null) {
        const parsed = tryParse(values);
        if (parsed.length > 0) return parsed;
      }
    }

    return [];
  };

  const primary = tryParse(raw);
  if (primary.length > 0) return primary;
  return tryParse(fallback);
}

/**
 * Normalizes both `customizationOptions` and simplified `customizations` arrays
 * into the unified CustomizationOption[] schema.
 */
export function normalizeProductCustomizations(
  customizationOptions?: ApiProduct['customizationOptions'],
  customizations?: ApiProduct['customizations']
): CustomizationOption[] {
  if (Array.isArray(customizationOptions) && customizationOptions.length > 0) {
    return customizationOptions.map((opt) => ({
      name: opt.name,
      defaultChoice: opt.defaultChoice,
      choices: (opt.choices || []).map((c) => ({
        label: c.label,
        extraPrice: Number(c.extraPrice ?? 0) || 0,
      })),
    }));
  }

  if (Array.isArray(customizations) && customizations.length > 0) {
    return customizations.map((item) => ({
      name: item.name,
      defaultChoice: 'No',
      choices: [
        { label: 'No', extraPrice: 0 },
        { label: 'Yes', extraPrice: Number(item.price ?? item.extraPrice ?? 0) || 0 },
      ],
    }));
  }

  return [];
}

export interface StoreState {
  loading: boolean;
  storeNotFound: boolean;
  tenantId: string;
  businessName: string;
  displayBusinessName: string;
  menuId: number;
  identity: ApiBusinessIdentity | null;
  header: ApiStoreHeader | null;
  brandingFooter: ApiBrandingFooter | null;
  whatsappOrderingEnabled: boolean;
  whatsappNumber: string;
  minOrderAmount: number;
  googleMapsReviewUrl: string | null;
  currencyLabel: string;
  branches: ApiBranch[];
  activeBranchId: number | string | null;
  setActiveBranchId: (id: number | string | null) => void;
  currentBranch: ApiBranch | null;
  sliders: ApiSliderItem[];
  sliderHeader: string | null;
  categories: ApiCategory[];
  products: Product[];
  storeInfo: StoreInfo;
  promoCards: PromoCardData[];
  refresh: () => Promise<void>;
}

/**
 * Custom hook that derives the complete normalized store state.
 * When called inside `StoreProvider`, this runs exactly ONCE for the whole tree.
 */
export function useStoreStateCalculation(initialData?: CompleteStoreData | null): StoreState {
  const pathname = usePathname();
  const segments = useMemo(() => pathname.split('/').filter(Boolean), [pathname]);
  const locale: Locale = i18n.locales.includes(segments[0] as Locale)
    ? (segments[0] as Locale)
    : i18n.defaultLocale;

  const requestedBusinessName = useMemo(() => extractBusinessNameFromPath(pathname), [pathname]);

  const hasInitialData = Boolean(
    initialData && (initialData.categories?.length || initialData.products?.length || initialData.header)
  );

  const [forceFetch, setForceFetch] = useState(false);
  const [userSelectedBranchId, setUserSelectedBranchId] = useState<number | string | null>(null);
  const urlBranchId = useUrlSearchParam('branchId');

  const shouldSkip = hasInitialData && !forceFetch;

  const queryArg = requestedBusinessName || skipToken;
  const infoQuery = useGetBusinessInfoQuery(queryArg, { skip: shouldSkip });
  const categoriesQuery = useGetCategoriesQuery(queryArg, { skip: shouldSkip });
  const productsQuery = useGetProductsQuery(
    requestedBusinessName ? { businessName: requestedBusinessName } : skipToken,
    { skip: shouldSkip }
  );

  const infoData = infoQuery.data;
  const rawTenantId =
    infoData?.tenantId ??
    infoData?.id ??
    infoData?.header?.tenantId ??
    initialData?.tenantId ??
    initialData?.header?.tenantId ??
    initialData?.identity?.id ??
    null;

  const businessName = infoData?.businessName || initialData?.businessName || requestedBusinessName || '';
  const tenantId = rawTenantId ? String(rawTenantId) : businessName;

  const hasInitialBrandingFooter = Boolean(
    initialData?.brandingFooter || initialData?.header?.brandingFooter || infoData?.brandingFooter || infoData?.header?.brandingFooter
  );

  // Fetch /api/menu/header/{tenantId} only if extended fields weren't already embedded in initial SSR data
  const headerQuery = useGetMenuHeaderQuery(
    rawTenantId && !hasInitialBrandingFooter ? String(rawTenantId) : skipToken
  );

  const header = useMemo<ApiStoreHeader | null>(() => {
    const rawHeader = infoData?.header || initialData?.header;
    const fetchedHeader = headerQuery.data;
    const rawDesc = infoData?.businessDescription || initialData?.identity?.businessDescription;
    if (!rawHeader && !fetchedHeader && !rawDesc && !infoData) return null;

    return {
      businessName: rawHeader?.businessName || infoData?.businessName || initialData?.businessName || null,
      displayBusinessName: rawHeader?.displayBusinessName || infoData?.displayBusinessName || initialData?.displayBusinessName || null,
      ...rawHeader,
      ...fetchedHeader,
      tenantId: fetchedHeader?.tenantId ?? rawHeader?.tenantId ?? rawTenantId,
      brandingFooter:
        fetchedHeader?.brandingFooter ??
        rawHeader?.brandingFooter ??
        infoData?.brandingFooter ??
        initialData?.brandingFooter ??
        null,
      whatsappOrderingEnabled:
        fetchedHeader?.whatsappOrderingEnabled ??
        rawHeader?.whatsappOrderingEnabled ??
        infoData?.whatsappOrderingEnabled ??
        null,
      whatsapp:
        fetchedHeader?.whatsapp ??
        rawHeader?.whatsapp ??
        infoData?.whatsapp ??
        fetchedHeader?.whatsappNumber ??
        rawHeader?.whatsappNumber ??
        infoData?.whatsappNumber ??
        null,
      minOrderAmount:
        fetchedHeader?.minOrderAmount ??
        rawHeader?.minOrderAmount ??
        infoData?.minOrderAmount ??
        null,
      googleMapsReviewUrl:
        fetchedHeader?.googleMapsReviewUrl ??
        rawHeader?.googleMapsReviewUrl ??
        infoData?.googleMapsReviewUrl ??
        null,
      slogan: rawHeader?.slogan || rawDesc || null,
      branches: rawHeader?.branches || (infoData as { branches?: ApiBranch[] } | undefined)?.branches || null,
      workingHours: rawHeader?.workingHours || (infoData as { workingHours?: ApiStoreHeader['workingHours'] } | undefined)?.workingHours || null,
      openClosedTimes: rawHeader?.openClosedTimes || (infoData as { openClosedTimes?: ApiStoreHeader['openClosedTimes'] } | undefined)?.openClosedTimes || null,
      isCurrentlyOpen: rawHeader?.isCurrentlyOpen ?? (infoData as { isCurrentlyOpen?: boolean } | undefined)?.isCurrentlyOpen,
      isTemporarilyClosed: rawHeader?.isTemporarilyClosed ?? (infoData as { isTemporarilyClosed?: boolean } | undefined)?.isTemporarilyClosed,
      addressDetails: rawHeader?.addressDetails || (infoData as { address?: ApiStoreHeader['addressDetails'] } | undefined)?.address || null,
      address: rawHeader?.address || (infoData as { address?: { formattedAddress?: string } } | undefined)?.address?.formattedAddress || rawHeader?.addressDetails?.formattedAddress || null,
    };
  }, [infoData, initialData, headerQuery.data, rawTenantId]);

  const branches = useMemo<ApiBranch[]>(() => {
    const rawBranches = header?.branches || [];
    return Array.isArray(rawBranches) ? rawBranches : [];
  }, [header]);

  const defaultBranchId = useMemo<number | string | null>(() => {
    if (branches.length === 0) return null;
    const main = branches.find((b) => b.isMainBranch) || branches[0];
    return main?.id ?? null;
  }, [branches]);

  const activeBranchIdState = userSelectedBranchId ?? urlBranchId ?? defaultBranchId;
  const branchChanged = userSelectedBranchId !== null || urlBranchId !== null;

  const setActiveBranchId = useCallback((id: number | string | null) => {
    setUserSelectedBranchId(id);
  }, []);

  const currentBranch = useMemo<ApiBranch | null>(() => {
    if (branches.length === 0) return null;
    return (
      branches.find((b) => String(b.id) === String(activeBranchIdState)) ||
      branches.find((b) => b.isMainBranch) ||
      branches[0] ||
      null
    );
  }, [branches, activeBranchIdState]);

  const shouldFetchSliders = !shouldSkip || branchChanged;
  const slidersQuery = useGetSlidersQuery(
    requestedBusinessName && shouldFetchSliders
      ? {
          businessName: requestedBusinessName,
          tenantId: rawTenantId ? String(rawTenantId) : null,
          branchId: activeBranchIdState,
        }
      : skipToken
  );

  const loading = !hasInitialData && (infoQuery.isLoading || slidersQuery.isLoading || categoriesQuery.isLoading || productsQuery.isLoading);
  const isFetching = !shouldSkip && (infoQuery.isFetching || slidersQuery.isFetching || categoriesQuery.isFetching || productsQuery.isFetching);

  const slidersData = slidersQuery.data;
  const categoriesData = categoriesQuery.data;
  const productsData = productsQuery.data;

  const displayBusinessName = infoData?.displayBusinessName || initialData?.displayBusinessName || businessName;
  const identity = infoData?.businessIdentity || initialData?.identity || null;

  // Use live slidersQuery response once successful (so empty active offers collapse smoothly),
  // otherwise keep initialData sliders as fallback.
  const sliders = slidersQuery.isSuccess
    ? (slidersData?.sliderItems ?? EMPTY_SLIDERS)
    : (initialData?.sliders ?? EMPTY_SLIDERS);
  const sliderHeader = slidersQuery.isSuccess
    ? (slidersData?.sliderHeader ?? null)
    : (initialData?.sliderHeader ?? null);

  const rawCategories = categoriesData ?? initialData?.categories ?? EMPTY_CATEGORIES;
  const apiProducts = productsData ?? initialData?.products ?? EMPTY_PRODUCTS;

  const categories = useMemo<ApiCategory[]>(() => {
    return rawCategories.map((c) => {
      const catProducts = apiProducts.filter((p) => Number(p.categoryId) === Number(c.id));
      return {
        ...c,
        categoryName: c.categoryName || c.category_Name || c.name || `Category ${c.id}`,
        categoryImageUrl: c.categoryImageUrl || c.imageUrl,
        productCount: catProducts.length,
        products: catProducts,
      };
    });
  }, [rawCategories, apiProducts]);

  const storeNotFound = Boolean(
    requestedBusinessName &&
    !hasInitialData &&
    !loading &&
    !isFetching &&
    (infoQuery.isError || (!infoData && !categoriesData && !productsData))
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const requestedArabic = identity?.typography?.arabicFont?.trim();
    const requestedEnglish = identity?.typography?.englishFont?.trim();

    let arabicFont = 'Cairo';
    if (requestedArabic && requestedArabic.toLowerCase() !== 'cairo' && requestedArabic.toLowerCase() !== 'string') {
      loadGoogleFont(requestedArabic);
      arabicFont = requestedArabic;
    }

    let englishFont = 'Roboto';
    if (requestedEnglish && requestedEnglish.toLowerCase() !== 'roboto' && requestedEnglish.toLowerCase() !== 'string') {
      loadGoogleFont(requestedEnglish);
      englishFont = requestedEnglish;
    }

    const arabicStack = `"${arabicFont}", "Cairo", sans-serif`;
    const englishStack = `"${englishFont}", "Roboto", sans-serif`;

    applyThemePalette(identity?.colors);

    root.style.setProperty('--font-arabic', arabicStack);
    root.style.setProperty('--font-english', englishStack);
    root.style.setProperty('--font-display', locale === 'ar' ? arabicStack : englishStack);
  }, [identity, locale]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const title = displayBusinessName || header?.businessName || identity?.businessName || businessName;
    const slogan = header?.slogan || identity?.slogan || '';

    if (title) document.title = slogan ? `${title} — ${slogan}` : title;
  }, [header, identity, businessName, displayBusinessName]);

  const storeInfo = useMemo<StoreInfo>(() => {
    const name = displayBusinessName || header?.displayBusinessName || header?.businessName || identity?.businessName || businessName;
    const address = header?.addressDetails?.formattedAddress || header?.address || '';
    const rawSocials = header?.socialLinks || header?.socials;
    const socials = rawSocials
      ? [
        rawSocials.whatsapp ? { platform: 'whatsapp' as const, url: formatSocialUrl('whatsapp', rawSocials.whatsapp) } : null,
        rawSocials.instagram ? { platform: 'instagram' as const, url: formatSocialUrl('instagram', rawSocials.instagram) } : null,
        rawSocials.facebook ? { platform: 'facebook' as const, url: formatSocialUrl('facebook', rawSocials.facebook) } : null,
        rawSocials.tiktok ? { platform: 'tiktok' as const, url: formatSocialUrl('tiktok', rawSocials.tiktok) } : null,
        (rawSocials.twitter || rawSocials.x) ? { platform: 'twitter' as const, url: formatSocialUrl('twitter', rawSocials.twitter || rawSocials.x) } : null,
        rawSocials.snapchat ? { platform: 'snapchat' as const, url: formatSocialUrl('snapchat', rawSocials.snapchat) } : null,
      ].filter(Boolean) as StoreInfo['socials']
      : [];

    const workingHours = parseWorkingHours(
      header?.workingHours,
      header?.openClosedTimes || (infoData as { openClosedTimes?: unknown } | undefined)?.openClosedTimes
    );

    const mapUrl =
      header?.addressDetails?.mapsUrl?.trim() ||
      (address ? `https://maps.google.com/?q=${encodeURIComponent(address)}` : undefined);

    return {
      name,
      nameAr: name,
      phone: header?.phoneNumber || '',
      address,
      addressAr: header?.addressAr || address,
      mapUrl,
      workingHours,
      socials,
      businessDescription: infoData?.businessDescription || identity?.businessDescription || undefined,
      isCurrentlyOpen: header?.isCurrentlyOpen ?? (infoData as { isCurrentlyOpen?: boolean } | undefined)?.isCurrentlyOpen,
      isTemporarilyClosed: header?.isTemporarilyClosed ?? (infoData as { isTemporarilyClosed?: boolean } | undefined)?.isTemporarilyClosed,
    };
  }, [header, identity, businessName, displayBusinessName, infoData]);

  const promoCards = useMemo<PromoCardData[]>(() => (Array.isArray(sliders) ? sliders : []).map((slider, index) => ({
    id: slider.id || index + 1,
    title: slider.header || slider.title || slider.name || slider.titleAr || '',
    description: slider.desc || slider.description || slider.descriptionAr || '',
    badge: slider.badgeText || slider.badge || slider.badgeAr || '',
    image: slider.imageUrl || slider.image || '',
    gradient: slider.gradient || '',
    backgroundColor: slider.bgColor || undefined,
    textColor: 'text-white',
    badgeColor: 'text-(--color-accent)',
    badgeBg: 'rgba(0, 0, 0, 0.4)',
    hasIcon: false,
    linkedItem: slider.linkedItem ?? null,
    linkedProductId: slider.linkedProductId ?? null,
    linkedCategoryId: slider.linkedCategoryId ?? null,
    linkedCategoryName: slider.linkedCategoryName ?? null,
  })), [sliders]);

  const products = useMemo<Product[]>(() => (Array.isArray(apiProducts) ? apiProducts : []).map((product) => {
    const compareAtRaw = product.compareAtPrice;
    const compareAtParsed =
      compareAtRaw === null || compareAtRaw === undefined || compareAtRaw === ''
        ? null
        : Number(compareAtRaw);
    const rawTemp = typeof product.tempTag === 'string' ? product.tempTag.toLowerCase() : '';
    const tempTag =
      rawTemp === 'hot' || rawTemp === 'iced' || rawTemp === 'neutral'
        ? (rawTemp as 'hot' | 'iced' | 'neutral')
        : undefined;
    const normalizedVariants = Array.isArray(product.variants)
      ? product.variants
          .filter((v) => v && typeof v.label === 'string' && Number.isFinite(Number(v.price)))
          .map((v) => ({
            id: String(v.id),
            label: v.label,
            labelAr: v.labelAr ?? undefined,
            price: Number(v.price),
            isDefault: Boolean(v.isDefault),
            sortOrder: typeof v.sortOrder === 'number' ? v.sortOrder : undefined,
          }))
          .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999))
      : undefined;

    return {
      id: String(product.id),
      name: product.productName || product.product_Name || product.name || '',
      description: product.description || '',
      price: product.price === undefined || product.price === null || product.price === '' ? '' : String(product.price),
      compareAtPrice: Number.isFinite(compareAtParsed) && (compareAtParsed ?? 0) > 0 ? compareAtParsed : null,
      rating: (product.rating ?? product.averageRating) == null ? '' : Number(product.rating ?? product.averageRating).toFixed(1),
      image: product.productImageUrl || product.product_ImageUrl || product.image || '',
      featured: Boolean(
        (product as { featured?: boolean; isFeatured?: boolean; is_Featured?: boolean }).featured ||
        (product as { featured?: boolean; isFeatured?: boolean; is_Featured?: boolean }).isFeatured ||
        (product as { featured?: boolean; isFeatured?: boolean; is_Featured?: boolean }).is_Featured
      ),
      isChefChoice: Boolean(product.isChefChoice),
      isAvailable: product.isAvailable !== false,
      categoryId: product.categoryId,
      category: product.categoryName || product.category || categories.find((category) => String(category.id) === String(product.categoryId))?.categoryName || '',
      ingredients: Array.isArray(product.ingredients) ? product.ingredients : [],
      dietaryTags: Array.isArray(product.dietaryTags) ? product.dietaryTags.filter((tag): tag is string => typeof tag === 'string') : undefined,
      tempTag,
      servingInfo: typeof product.servingInfo === 'string' && product.servingInfo.trim() ? product.servingInfo.trim() : undefined,
      leadTimeHours: typeof product.leadTimeHours === 'number' && Number.isFinite(product.leadTimeHours) ? product.leadTimeHours : undefined,
      calories: typeof product.calories === 'number' && Number.isFinite(product.calories) ? product.calories : undefined,
      variants: normalizedVariants && normalizedVariants.length > 0 ? normalizedVariants : undefined,
      customizationOptions: normalizeProductCustomizations(
        product.customizationOptions,
        product.customizations
      ),
      reviews: Array.isArray(product.reviews) ? product.reviews.map((review) => ({
        reviewer: review.reviewer || review.nameCustomer || 'Customer',
        date: review.date || review.createdAt || '',
        rating: review.rating || 5,
        comment: review.comment || review.content || '',
      })) : undefined,
    };
  }), [apiProducts, categories]);

  const brandingFooter = header?.brandingFooter ?? initialData?.brandingFooter ?? null;
  const whatsappOrderingEnabled = Boolean(header?.whatsappOrderingEnabled);
  const whatsappNumber = String(
    header?.whatsapp ||
    header?.whatsappNumber ||
    header?.socialLinks?.whatsapp ||
    header?.socials?.whatsapp ||
    header?.phoneNumber ||
    ''
  );
  const minOrderAmount = Number(header?.minOrderAmount ?? 0) || 0;
  const googleMapsReviewUrl = header?.googleMapsReviewUrl?.trim() || null;
  const currencyLabel =
    header?.currencySymbol?.trim() ||
    header?.currency?.trim() ||
    (locale === 'ar' ? 'ج.م' : 'EGP');

  const refresh = useCallback(async () => {
    setForceFetch(true);
    await Promise.all([
      infoQuery.refetch(),
      slidersQuery.refetch(),
      categoriesQuery.refetch(),
      productsQuery.refetch(),
    ]);
  }, [infoQuery, slidersQuery, categoriesQuery, productsQuery]);

  return useMemo<StoreState>(() => ({
    loading,
    storeNotFound,
    tenantId,
    businessName,
    displayBusinessName,
    menuId: 0,
    identity,
    header,
    brandingFooter,
    whatsappOrderingEnabled,
    whatsappNumber,
    minOrderAmount,
    googleMapsReviewUrl,
    currencyLabel,
    branches,
    activeBranchId: activeBranchIdState,
    setActiveBranchId,
    currentBranch,
    sliders,
    sliderHeader,
    categories,
    products,
    storeInfo,
    promoCards,
    refresh,
  }), [
    loading,
    storeNotFound,
    tenantId,
    businessName,
    displayBusinessName,
    identity,
    header,
    brandingFooter,
    whatsappOrderingEnabled,
    whatsappNumber,
    minOrderAmount,
    googleMapsReviewUrl,
    currencyLabel,
    branches,
    activeBranchIdState,
    setActiveBranchId,
    currentBranch,
    sliders,
    sliderHeader,
    categories,
    products,
    storeInfo,
    promoCards,
    refresh,
  ]);
}

export { useStore, StoreProvider, InitialStoreProvider } from '@/context/InitialStoreContext';
