// src/lib/api/menuApi.ts
import { cache } from 'react';
import { API_BASE_URL } from '../constants';
import type {
  ApiBusinessInfo,
  ApiPaginatedBusinessInfos,
  ApiBusinessMenu,
  ApiSlidersResponse,
  ApiCategory,
  ApiProduct,
  ApiProductDetails,
  ApiReviewItem,
  ApiReviewRequest,
  ApiStoreHeader,
  CompleteStoreData,
} from '../types/menuApi';

interface FetchApiOptions extends RequestInit {
  revalidateSeconds?: number;
  timeoutMs?: number;
}

/**
 * Generic fetcher for Web Menu API endpoints.
 * Response media type: text/plain (JSON body).
 */
async function fetchApi<T>(path: string, options?: FetchApiOptions): Promise<T | null> {
  const url = typeof window === 'undefined' ? `${API_BASE_URL}${path}` : path;
  const controller = new AbortController();
  const { revalidateSeconds = 60, timeoutMs = 15000, ...fetchInit } = options ?? {};
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...fetchInit,
      signal: fetchInit.signal || controller.signal,
      headers: {
        Accept: 'text/plain, application/json',
        'Content-Type': 'application/json',
        ...fetchInit.headers,
      },
      // Revalidate cache cleanly for SSR + fresh updates
      next: { revalidate: revalidateSeconds },
    });

    if (!res.ok) {
      if (res.status !== 404) {
        console.warn(`[WebMenuAPI] ${fetchInit.method || 'GET'} ${path} responded with status ${res.status}`);
      }
      return null;
    }

    const body = await res.text();
    let json: unknown;
    try {
      json = JSON.parse(body);
    } catch {
      json = body;
    }
    // Support either direct data or { success, data } envelope
    if (json && typeof json === 'object' && 'data' in json && (json as Record<string, unknown>).data !== undefined) {
      return (json as Record<string, unknown>).data as T;
    }
    return json as T;
  } catch (error) {
    console.error(`[WebMenuAPI] Error fetching ${path}:`, error);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Web Menu API Client — implements the endpoints defined in the API spec.
 */
export const webMenuApi = {
  /** GET /api/menu/businesses — Get all business names. */
  async getBusinesses(): Promise<string[] | null> {
    return fetchApi<string[]>('/api/menu/businesses');
  },

  /**
   * GET /api/menu/infos?pageNumber=&pageSize=
   * Get paginated business information and branding for all businesses.
   */
  async getBusinessInfos(params?: { pageNumber?: number; pageSize?: number }): Promise<ApiPaginatedBusinessInfos | null> {
    const pageNumber = params?.pageNumber ?? 1;
    const pageSize = params?.pageSize ?? 10;
    return fetchApi<ApiPaginatedBusinessInfos>(`/api/menu/infos?pageNumber=${pageNumber}&pageSize=${pageSize}`);
  },

  /** GET /api/menu/{businessName} — Get complete store menu. */
  async getMenu(businessName: string): Promise<ApiBusinessMenu | null> {
    return fetchApi<ApiBusinessMenu>(`/api/menu/${encodeURIComponent(businessName)}`);
  },

  /** GET /api/menu/{businessName}/info — Get business information, branding and theme. */
  async getBusinessInfo(businessName: string): Promise<ApiBusinessInfo | null> {
    return fetchApi<ApiBusinessInfo>(`/api/menu/${encodeURIComponent(businessName)}/info`);
  },

  /** GET /api/menu/header/{tenantId} — Get extended header flags (brandingFooter, whatsapp, reviewBoost). */
  async getHeaderByTenantId(tenantId: string | number): Promise<ApiStoreHeader | null> {
    return fetchApi<ApiStoreHeader>(`/api/menu/header/${encodeURIComponent(String(tenantId))}`, {
      revalidateSeconds: 60,
      timeoutMs: 4000,
    });
  },

  /**
   * GET /api/menu/{businessName}/sliders or GET /api/menu/sliders?tenantId=...&branchId=...
   * Uses short revalidation (30s) so Happy Hour / scheduled sliders update on time.
   */
  async getBusinessSliders(
    businessName: string,
    branchId?: string | number | null,
    tenantId?: string | number | null
  ): Promise<ApiSlidersResponse | null> {
    if (tenantId) {
      const qs = new URLSearchParams({ tenantId: String(tenantId) });
      if (branchId !== undefined && branchId !== null && String(branchId) !== '') {
        qs.set('branchId', String(branchId));
      }
      const res = await fetchApi<ApiSlidersResponse>(`/api/menu/sliders?${qs.toString()}`, {
        revalidateSeconds: 30,
      });
      if (res) return res;
    }

    const branchQuery =
      branchId !== undefined && branchId !== null && String(branchId) !== ''
        ? `?branchId=${encodeURIComponent(String(branchId))}`
        : '';

    return fetchApi<ApiSlidersResponse>(
      `/api/menu/${encodeURIComponent(businessName)}/sliders${branchQuery}`,
      { revalidateSeconds: 30 }
    );
  },

  /** GET /api/menu/{businessName}/categories — Get all categories for the business menu. */
  async getBusinessCategories(businessName: string): Promise<ApiCategory[] | null> {
    return fetchApi<ApiCategory[]>(`/api/menu/${encodeURIComponent(businessName)}/categories`);
  },

  /**
   * GET /api/menu/{businessName}/products — Get all products, optionally filtered by category.
   * @param categoryId Optional category filter (integer).
   */
  async getBusinessProducts(businessName: string, categoryId?: number): Promise<ApiProduct[] | null> {
    const query = categoryId === undefined ? '' : `?categoryId=${encodeURIComponent(categoryId)}`;
    return fetchApi<ApiProduct[]>(`/api/menu/${encodeURIComponent(businessName)}/products${query}`);
  },

  /**
   * GET /api/menu/{businessName}/products/{productId} — Get detailed information for a specific product.
   * Automatically increments view counter.
   */
  async getBusinessProductDetails(businessName: string, productId: number): Promise<ApiProductDetails | null> {
    return fetchApi<ApiProductDetails>(
      `/api/menu/${encodeURIComponent(businessName)}/products/${encodeURIComponent(productId)}`
    );
  },

  /**
   * GET /api/menu/{businessName}/products/{productId}/reviews — Get all available reviews for a product.
   */
  async getProductReviews(businessName: string, productId: number): Promise<ApiReviewItem[] | null> {
    return fetchApi<ApiReviewItem[]>(
      `/api/menu/${encodeURIComponent(businessName)}/products/${encodeURIComponent(productId)}/reviews`
    );
  },

  /**
   * POST /api/menu/{businessName}/products/{productId}/reviews — Submit a customer review.
   * Returns 201 Created with the saved review on success, or null on failure.
   */
  async postProductReview(
    businessName: string,
    productId: number,
    review: ApiReviewRequest
  ): Promise<ApiReviewItem | null> {
    const path = `/api/menu/${encodeURIComponent(businessName)}/products/${encodeURIComponent(productId)}/reviews`;
    const url = typeof window === 'undefined' ? `${API_BASE_URL}${path}` : path;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch(url, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          Accept: 'text/plain, application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(review),
      });

      if (!res.ok) {
        console.warn(`[WebMenuAPI] POST ${path} responded with status ${res.status}`);
        return null;
      }

      const body = await res.text();
      let json: unknown;
      try {
        json = JSON.parse(body);
      } catch {
        json = body;
      }
      if (json && typeof json === 'object' && 'data' in json && (json as Record<string, unknown>).data !== undefined) {
        return (json as Record<string, unknown>).data as ApiReviewItem;
      }
      return json as ApiReviewItem;
    } catch (error) {
      console.error(`[WebMenuAPI] Error posting review to ${path}:`, error);
      return null;
    } finally {
      clearTimeout(timeout);
    }
  },

  /**
   * High-level aggregator that resolves the complete store data by calling
   * specialised endpoints.
   */
  getCompleteStoreData: cache(async (customBusinessName?: string): Promise<CompleteStoreData> => {
    const businessName = customBusinessName;

    if (!businessName) {
      return {
        tenantId: null,
        businessName: '',
        displayBusinessName: '',
        menuId: 0,
        identity: null,
        header: null,
        brandingFooter: null,
        sliders: null,
        sliderHeader: null,
        categories: null,
        products: null,
      };
    }

    const [infoRes, slidersRes, categoriesRes, productsRes] = await Promise.all([
      webMenuApi.getBusinessInfo(businessName),
      webMenuApi.getBusinessSliders(businessName),
      webMenuApi.getBusinessCategories(businessName),
      webMenuApi.getBusinessProducts(businessName),
    ]);

    const identity = infoRes?.businessIdentity || null;
    const rawHeader = infoRes?.header || null;
    const resolvedTenantId =
      infoRes?.tenantId ?? infoRes?.id ?? rawHeader?.tenantId ?? identity?.id ?? null;

    let extraHeader: ApiStoreHeader | null = null;
    const hasEmbeddedBrandingFooter = Boolean(
      infoRes?.brandingFooter || rawHeader?.brandingFooter
    );
    if (resolvedTenantId && !hasEmbeddedBrandingFooter) {
      extraHeader = await webMenuApi.getHeaderByTenantId(String(resolvedTenantId));
    }

    const header: ApiStoreHeader | null =
      rawHeader || extraHeader || infoRes
        ? {
            ...rawHeader,
            ...extraHeader,
            tenantId: resolvedTenantId ?? extraHeader?.tenantId ?? rawHeader?.tenantId,
            brandingFooter:
              extraHeader?.brandingFooter ??
              rawHeader?.brandingFooter ??
              infoRes?.brandingFooter ??
              null,
            whatsappOrderingEnabled:
              extraHeader?.whatsappOrderingEnabled ??
              rawHeader?.whatsappOrderingEnabled ??
              infoRes?.whatsappOrderingEnabled ??
              null,
            whatsapp:
              extraHeader?.whatsapp ??
              rawHeader?.whatsapp ??
              infoRes?.whatsapp ??
              rawHeader?.whatsappNumber ??
              infoRes?.whatsappNumber ??
              null,
            minOrderAmount:
              extraHeader?.minOrderAmount ??
              rawHeader?.minOrderAmount ??
              infoRes?.minOrderAmount ??
              null,
            googleMapsReviewUrl:
              extraHeader?.googleMapsReviewUrl ??
              rawHeader?.googleMapsReviewUrl ??
              infoRes?.googleMapsReviewUrl ??
              null,
          }
        : null;

    if (infoRes?.businessDescription && header && !header.slogan) {
      header.slogan = infoRes.businessDescription;
    }

    const sliders = slidersRes?.sliderItems || null;
    const sliderHeader = slidersRes?.sliderHeader || null;

    const rawCategories: ApiCategory[] = categoriesRes || [];
    const rawProducts: ApiProduct[] = productsRes || [];

    // Map categories with accurate productCount and product links
    const categories: ApiCategory[] = rawCategories.map((c: ApiCategory) => {
      const catProducts = rawProducts.filter((p: ApiProduct) => Number(p.categoryId) === Number(c.id));
      return {
        id: c.id,
        categoryName: c.categoryName || c.category_Name || c.name || `Category ${c.id}`,
        categoryImageUrl: c.categoryImageUrl || c.imageUrl,
        menuId: c.menuId,
        productCount: catProducts.length,
        products: catProducts,
      };
    });

    // Ensure all products have categoryName populated
    const products: ApiProduct[] = rawProducts.map((p: ApiProduct) => {
      const matchedCat = categories.find((c: ApiCategory) => Number(c.id) === Number(p.categoryId));
      return {
        ...p,
        categoryName: p.categoryName || matchedCat?.categoryName,
      };
    });

    return {
      tenantId: resolvedTenantId ? String(resolvedTenantId) : null,
      businessName: infoRes?.businessName || businessName,
      displayBusinessName: infoRes?.displayBusinessName || infoRes?.businessName || businessName,
      menuId: 0,
      identity,
      header,
      brandingFooter: header?.brandingFooter ?? null,
      sliders,
      sliderHeader,
      categories: categories.length > 0 ? categories : null,
      products: products.length > 0 ? products : null,
    };
  }),
};
