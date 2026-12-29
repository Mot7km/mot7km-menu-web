import type {
  ApiBranch,
  ApiBusinessInfo,
  ApiBusinessMenu,
  ApiCategory,
  ApiProduct,
  ApiStoreHeader,
  CompleteStoreData,
} from '@/lib/types/menuApi';

export interface MergeHeaderInput {
  rawHeader?: ApiStoreHeader | null;
  extraHeader?: ApiStoreHeader | null;
  infoRes?: ApiBusinessInfo | null;
  initialHeader?: ApiStoreHeader | null;
  resolvedTenantId?: string | number | null;
  businessName?: string | null;
  displayBusinessName?: string | null;
  businessDescription?: string | null;
  initialBrandingFooter?: ApiStoreHeader['brandingFooter'];
}

/**
 * Merges store header fields across info, extended header, and SSR initial data
 * with consistent precedence.
 */
export function mergeStoreHeader({
  rawHeader,
  extraHeader,
  infoRes,
  initialHeader,
  resolvedTenantId,
  businessName,
  displayBusinessName,
  businessDescription,
  initialBrandingFooter,
}: MergeHeaderInput): ApiStoreHeader | null {
  const baseHeader = rawHeader || initialHeader;
  const rawDesc = infoRes?.businessDescription ?? businessDescription;

  if (!baseHeader && !extraHeader && !rawDesc && !infoRes) {
    return null;
  }

  const infoExtra = infoRes as
    | (ApiBusinessInfo & {
        branches?: ApiBranch[];
        workingHours?: ApiStoreHeader['workingHours'];
        openClosedTimes?: ApiStoreHeader['openClosedTimes'];
        isCurrentlyOpen?: boolean;
        isTemporarilyClosed?: boolean;
        address?: ApiStoreHeader['addressDetails'];
      })
    | null
    | undefined;

  return {
    businessName: baseHeader?.businessName || infoRes?.businessName || businessName || null,
    displayBusinessName:
      baseHeader?.displayBusinessName || infoRes?.displayBusinessName || displayBusinessName || null,
    ...baseHeader,
    ...extraHeader,
    tenantId: extraHeader?.tenantId ?? baseHeader?.tenantId ?? resolvedTenantId ?? null,
    brandingFooter:
      extraHeader?.brandingFooter ??
      baseHeader?.brandingFooter ??
      infoRes?.brandingFooter ??
      initialBrandingFooter ??
      null,
    whatsappOrderingEnabled:
      extraHeader?.whatsappOrderingEnabled ??
      baseHeader?.whatsappOrderingEnabled ??
      infoRes?.whatsappOrderingEnabled ??
      null,
    whatsapp:
      extraHeader?.whatsapp ??
      baseHeader?.whatsapp ??
      infoRes?.whatsapp ??
      extraHeader?.whatsappNumber ??
      baseHeader?.whatsappNumber ??
      infoRes?.whatsappNumber ??
      null,
    minOrderAmount:
      extraHeader?.minOrderAmount ??
      baseHeader?.minOrderAmount ??
      infoRes?.minOrderAmount ??
      null,
    googleMapsReviewUrl:
      extraHeader?.googleMapsReviewUrl ??
      baseHeader?.googleMapsReviewUrl ??
      infoRes?.googleMapsReviewUrl ??
      null,
    slogan: extraHeader?.slogan || baseHeader?.slogan || rawDesc || null,
    branches: baseHeader?.branches || infoExtra?.branches || null,
    workingHours: baseHeader?.workingHours || infoExtra?.workingHours || null,
    openClosedTimes: baseHeader?.openClosedTimes || infoExtra?.openClosedTimes || null,
    isCurrentlyOpen: baseHeader?.isCurrentlyOpen ?? infoExtra?.isCurrentlyOpen,
    isTemporarilyClosed: baseHeader?.isTemporarilyClosed ?? infoExtra?.isTemporarilyClosed,
    addressDetails: baseHeader?.addressDetails || infoExtra?.address || null,
    address:
      baseHeader?.address ||
      infoExtra?.address?.formattedAddress ||
      baseHeader?.addressDetails?.formattedAddress ||
      null,
  };
}

/**
 * Normalizes raw categories and attaches matching products and counts.
 */
export function normalizeCategories(
  rawCategories: ApiCategory[],
  rawProducts: ApiProduct[]
): ApiCategory[] {
  return rawCategories.map((c) => {
    const catProducts = rawProducts.filter((p) => Number(p.categoryId) === Number(c.id));
    return {
      ...c,
      id: c.id,
      categoryName: c.categoryName || c.category_Name || c.name || `Category ${c.id}`,
      categoryImageUrl: c.categoryImageUrl || c.imageUrl,
      menuId: c.menuId,
      productCount: catProducts.length,
      products: catProducts,
    };
  });
}

/**
 * Normalizes raw products and populates categoryName from normalized categories.
 */
export function normalizeApiProducts(
  rawProducts: ApiProduct[],
  categories: ApiCategory[]
): ApiProduct[] {
  return rawProducts.map((p) => {
    const matchedCat = categories.find((c) => Number(c.id) === Number(p.categoryId));
    return {
      ...p,
      categoryId: p.categoryId ?? (matchedCat ? Number(matchedCat.id) : undefined),
      categoryName: p.categoryName || matchedCat?.categoryName,
    };
  });
}

/**
 * Normalizes a complete menu response into CompleteStoreData.
 */
export function normalizeCompleteMenu(
  rawMenu: ApiBusinessMenu,
  requestedBusinessName: string
): CompleteStoreData {
  const categories = (rawMenu.categories || []).map((category) => ({
    ...category,
    categoryName:
      category.categoryName || category.category_Name || category.name || `Category ${category.id}`,
    categoryImageUrl: category.categoryImageUrl || category.imageUrl,
    productCount: category.products?.length ?? category.productCount,
  }));

  const products = categories.flatMap((category) =>
    (category.products || []).map((product) => ({
      ...product,
      categoryId: product.categoryId ?? Number(category.id),
      categoryName: product.categoryName ?? category.categoryName,
    }))
  );

  const sliderItems = rawMenu.sliders?.sliderItems || [];
  const tenantId =
    rawMenu.tenantId ?? rawMenu.id ?? rawMenu.header?.tenantId ?? rawMenu.businessIdentity?.id ?? null;

  return {
    tenantId: tenantId ? String(tenantId) : null,
    businessName: rawMenu.businessName || requestedBusinessName,
    displayBusinessName: rawMenu.displayBusinessName || rawMenu.businessName || requestedBusinessName,
    menuId: 0,
    identity: rawMenu.businessIdentity || null,
    header: rawMenu.header || null,
    brandingFooter: rawMenu.brandingFooter ?? rawMenu.header?.brandingFooter ?? null,
    sliders: sliderItems,
    sliderHeader: rawMenu.sliders?.sliderHeader || null,
    categories,
    products,
  };
}
