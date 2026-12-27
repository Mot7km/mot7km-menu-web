import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  ApiBusinessInfo,
  ApiPaginatedBusinessInfos,
  ApiBusinessMenu,
  ApiCategory,
  ApiProduct,
  ApiProductDetails,
  ApiReviewItem,
  ApiSlidersResponse,
  ApiStoreHeader,
  CompleteStoreData,
} from '@/lib/types/menuApi';

export type { CompleteStoreData };

export type SlidersQueryArg =
  | string
  | {
      businessName: string;
      tenantId?: string | null;
      branchId?: string | number | null;
    };

function normalizeMenu(rawMenu: ApiBusinessMenu, requestedBusinessName: string): CompleteStoreData {
  const categories = rawMenu.categories?.map((category) => ({
    ...category,
    categoryName: category.categoryName || category.category_Name || category.name || `Category ${category.id}`,
    categoryImageUrl: category.categoryImageUrl || category.imageUrl,
    productCount: category.products?.length ?? category.productCount,
  })) || [];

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

export const menuApi = createApi({
  reducerPath: 'menuApi',
  baseQuery: fetchBaseQuery({ baseUrl: '/' }),
  keepUnusedDataFor: 300,
  tagTypes: ['Menu', 'BusinessInfo', 'MenuHeader', 'Sliders', 'Categories', 'Products', 'Reviews'],
  endpoints: (builder) => ({
    getMenu: builder.query<CompleteStoreData, string>({
      query: (businessName) => `/api/menu/${encodeURIComponent(businessName)}`,
      transformResponse: (data: ApiBusinessMenu, _, businessName) => normalizeMenu(data, businessName),
      providesTags: (_result, _error, businessName) => [{ type: 'Menu', id: businessName }],
    }),

    /** GET /api/menu/{businessName}/info — Theme, branding & store headers */
    getBusinessInfo: builder.query<ApiBusinessInfo, string>({
      query: (businessName) => `/api/menu/${encodeURIComponent(businessName)}/info`,
      providesTags: (_result, _error, businessName) => [{ type: 'BusinessInfo', id: businessName }],
    }),

    /** GET /api/menu/header/{tenantId} — Extended header flags (brandingFooter, whatsapp, reviewBoost) */
    getMenuHeader: builder.query<ApiStoreHeader, string>({
      query: (tenantId) => `/api/menu/header/${encodeURIComponent(tenantId)}`,
      providesTags: (_result, _error, tenantId) => [{ type: 'MenuHeader', id: tenantId }],
      keepUnusedDataFor: 60,
    }),

    /**
     * GET /api/menu/sliders?tenantId=...&branchId=... or /api/menu/{businessName}/sliders
     * Short TTL (60s) so Happy Hour / scheduled sliders stay accurate.
     */
    getSliders: builder.query<ApiSlidersResponse, SlidersQueryArg>({
      query: (arg) => {
        if (typeof arg === 'string') {
          return `/api/menu/${encodeURIComponent(arg)}/sliders`;
        }
        const { businessName, tenantId, branchId } = arg;
        if (tenantId) {
          const qs = new URLSearchParams({ tenantId: String(tenantId) });
          if (branchId !== undefined && branchId !== null && String(branchId) !== '') {
            qs.set('branchId', String(branchId));
          }
          return `/api/menu/sliders?${qs.toString()}`;
        }
        const branchQuery =
          branchId !== undefined && branchId !== null && String(branchId) !== ''
            ? `?branchId=${encodeURIComponent(String(branchId))}`
            : '';
        return `/api/menu/${encodeURIComponent(businessName)}/sliders${branchQuery}`;
      },
      providesTags: (_result, _error, arg) => {
        const id = typeof arg === 'string' ? arg : `${arg.businessName}:${arg.branchId ?? 'all'}`;
        return [{ type: 'Sliders', id }];
      },
      keepUnusedDataFor: 60,
    }),

    /** GET /api/menu/{businessName}/categories — Categories list */
    getCategories: builder.query<ApiCategory[], string>({
      query: (businessName) => `/api/menu/${encodeURIComponent(businessName)}/categories`,
      providesTags: (_result, _error, businessName) => [{ type: 'Categories', id: businessName }],
    }),

    /** GET /api/menu/{businessName}/products?categoryId= — Products list */
    getProducts: builder.query<ApiProduct[], { businessName: string; categoryId?: number }>({
      query: ({ businessName, categoryId }) => {
        const query = categoryId !== undefined ? `?categoryId=${encodeURIComponent(categoryId)}` : '';
        return `/api/menu/${encodeURIComponent(businessName)}/products${query}`;
      },
      providesTags: (_result, _error, { businessName }) => [{ type: 'Products', id: businessName }],
    }),

    /** GET /api/menu/{businessName}/products/{productId} — Product details */
    getProductDetails: builder.query<ApiProductDetails, { businessName: string; productId: number | string }>({
      query: ({ businessName, productId }) =>
        `/api/menu/${encodeURIComponent(businessName)}/products/${encodeURIComponent(productId)}`,
      providesTags: (_result, _error, { productId }) => [{ type: 'Products', id: productId }],
      keepUnusedDataFor: 600, // 10 min — product details rarely change mid-session
    }),

    /** GET /api/menu/{businessName}/products/{productId}/reviews — Reviews */
    getProductReviews: builder.query<ApiReviewItem[], { businessName: string; productId: number | string }>({
      query: ({ businessName, productId }) =>
        `/api/menu/${encodeURIComponent(businessName)}/products/${encodeURIComponent(productId)}/reviews`,
      providesTags: (_result, _error, { productId }) => [{ type: 'Reviews', id: productId }],
      keepUnusedDataFor: 600, // 10 min
    }),

    /** GET /api/menu/infos?pageNumber=&pageSize= — Paginated business information and branding */
    getBusinessInfos: builder.query<ApiPaginatedBusinessInfos, { pageNumber?: number; pageSize?: number } | void>({
      query: (params) => {
        const pageNumber = params?.pageNumber ?? 1;
        const pageSize = params?.pageSize ?? 10;
        return `/api/menu/infos?pageNumber=${pageNumber}&pageSize=${pageSize}`;
      },
      providesTags: (result) =>
        result
          ? [
              ...result.items.map((item) => ({ type: 'BusinessInfo' as const, id: item.businessName })),
              { type: 'BusinessInfo', id: 'LIST' },
            ]
          : [{ type: 'BusinessInfo', id: 'LIST' }],
      keepUnusedDataFor: 300,
    }),
  }),
});

export const {
  useGetMenuQuery,
  useGetBusinessInfoQuery,
  useGetMenuHeaderQuery,
  useGetBusinessInfosQuery,
  useGetSlidersQuery,
  useGetCategoriesQuery,
  useGetProductsQuery,
  useGetProductDetailsQuery,
  useGetProductReviewsQuery,
} = menuApi;
