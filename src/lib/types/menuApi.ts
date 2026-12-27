// src/lib/types/menuApi.ts

/**
 * Semantic 11-token color palette definition for a single theme mode (light or dark).
 */
export interface ApiColorPalette {
  primary?: string | null;
  onPrimary?: string | null;
  secondary?: string | null;
  onSecondary?: string | null;
  background?: string | null;
  surface?: string | null;
  surfaceSubtle?: string | null;
  textPrimary?: string | null;
  textSecondary?: string | null;
  border?: string | null;
  accent?: string | null;
}

/**
 * Brand color definition returned by the Web Menu API.
 * Supports the full light & dark semantic palette schema,
 * with backward-compatible fallback to the legacy 3-color palette.
 */
export interface ApiBrandColors {
  // New API structure
  light?: ApiColorPalette | null;
  dark?: ApiColorPalette | null;

  // Legacy flat 3-color structure
  primary?: string | null;
  secondary?: string | null;
  accent?: string | null;
}

export interface ApiTypography {
  id?: string;
  arabicFont?: string | null;
  englishFont?: string | null;
}

export type MenuTemplateId =
  | 'free_text'
  | 'free_list'
  | 'free_grid'
  | 'classic'
  | 'qsr'
  | 'compact'
  | 'dining'
  | 'cafe'
  | 'juice'
  | 'bakery';

export type MenuPlanTier = 'free' | 'starter' | 'pro_brand';

export interface ApiTemplateOptions {
  variant?: 'default' | 'casual' | 'fine_dining' | string | null;
  showImages?: boolean | null;
  showPromoBanner?: boolean | null;
  priceColumns?: string[] | null;
  showCalories?: boolean | null;
  showPreorderNotice?: boolean | null;
}

export interface ApiProductVariant {
  id: string | number;
  label: string;
  labelAr?: string | null;
  price: number;
  isDefault?: boolean | null;
  sortOrder?: number | null;
}

export interface ApiBusinessIdentity {
  id?: string;
  businessName?: string | null;
  businessDescription?: string | null;
  logo?: string | null;
  slogan?: string | null;
  colors?: ApiBrandColors | null;
  typography?: ApiTypography | null;
  templateId?: MenuTemplateId | string | null;
  templateOptions?: ApiTemplateOptions | null;
}

export interface ApiSocials {
  whatsapp?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  tiktok?: string | null;
  twitter?: string | null;
  x?: string | null;
  snapchat?: string | null;
  [key: string]: string | null | undefined;
}

export interface ApiWorkingHoursDay {
  dayOfWeek: number;
  dayName?: string;
  isOpen?: boolean;
  openTime?: string;
  closeTime?: string;
}

export interface ApiWorkingHoursObject {
  isTemporarilyClosed?: boolean;
  isClosed?: boolean;
  isCurrentlyOpen?: boolean;
  notes?: string;
  openTime?: string;
  closeTime?: string;
  days?: ApiWorkingHoursDay[];
}

export interface ApiOpenClosedTime {
  dayOfWeek: number;
  dayName?: string;
  openTime?: string;
  closeTime?: string;
  isClosed?: boolean;
}

export type BrandingFooterMode = 'promo_banner' | 'minimal_footer' | 'none';

export interface ApiBrandingFooter {
  mode: BrandingFooterMode;
  referralUrl?: string | null;
  text?: string | null;
  ctaText?: string | null;
}

export interface ApiStoreHeader {
  tenantId?: string | number | null;
  businessName?: string | null;
  displayBusinessName?: string | null;
  logo?: string | null;
  logoUrl?: string | null;
  slogan?: string | null;
  backGroundImage?: string | null;
  coverUrl?: string | null;
  phoneNumber?: string | null;
  address?: string | null;
  addressAr?: string | null;
  addressDetails?: ApiAddressDetails | null;
  socialLinks?: ApiSocials | null;
  socials?: ApiSocials | null;
  workingHours?:
    | ApiWorkingHoursObject
    | Array<{
        day: number;
        open: string;
        close: string;
        isClosed?: boolean;
      }>
    | null;
  openClosedTimes?: ApiOpenClosedTime[] | null;
  isCurrentlyOpen?: boolean;
  isTemporarilyClosed?: boolean;
  branches?: ApiBranch[] | null;
  brandingFooter?: ApiBrandingFooter | null;
  whatsappOrderingEnabled?: boolean | null;
  whatsapp?: string | null;
  whatsappNumber?: string | null;
  minOrderAmount?: number | null;
  googleMapsReviewUrl?: string | null;
  currency?: string | null;
  currencySymbol?: string | null;
}

export interface ApiAddressDetails {
  street?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  formattedAddress?: string | null;
  mapsUrl?: string | null;
}

export interface ApiBranch {
  id: number | string;
  name?: string | null;
  location?: string | null;
  isMainBranch?: boolean;
  address?: ApiAddressDetails | null;
  workingHours?: ApiWorkingHoursObject | null;
  phone?: string | null;
  phoneNumber?: string | null;
}

export interface ApiSliderLinkedItem {
  type?: 'product' | 'category' | string;
  id?: number | string | null;
  productId?: number | string | null;
  categoryId?: number | string | null;
  categoryName?: string | null;
  label?: string | null;
  url?: string | null;
}

export interface ApiSliderItem {
  id?: number;
  name?: string | null;
  title?: string | null;
  titleAr?: string | null;
  header?: string | null;
  description?: string | null;
  descriptionAr?: string | null;
  desc?: string | null;
  badge?: string | null;
  badgeAr?: string | null;
  badgeText?: string | null;
  gradient?: string | null;
  bgColor?: string | null;
  imageUrl?: string | null;
  image?: string | null;
  menuId?: number;
  linkedItem?: ApiSliderLinkedItem | number | string | null;
  linkedProductId?: number | string | null;
  linkedCategoryId?: number | string | null;
  linkedCategoryName?: string | null;
}

export interface ApiSlidersResponse {
  sliderHeader?: string | null;
  sliderItems?: ApiSliderItem[] | null;
}

export type ApiSlider = ApiSliderItem;

export interface ApiProduct {
  id: number | string;
  productName?: string | null;
  product_Name?: string | null;
  name?: string | null;
  price?: number | string;
  compareAtPrice?: number | string | null;
  productImageUrl?: string | null;
  product_ImageUrl?: string | null;
  image?: string | null;
  description?: string | null;
  category?: string | null;
  categoryName?: string | null;
  categoryId?: number;
  viewCounter?: number;
  rating?: number;
  averageRating?: number;
  favoriteCount?: number;
  reviewCount?: number;
  ingredients?: string[];
  badgesId?: unknown[];
  customizationOptions?: ApiCustomizationOption[];
  customizations?: Array<{ id: number | string; name: string; price?: number; extraPrice?: number }>;
  variants?: ApiProductVariant[] | null;
  tempTag?: 'hot' | 'iced' | 'neutral' | string | null;
  isChefChoice?: boolean | null;
  isFeatured?: boolean | null;
  featured?: boolean | null;
  dietaryTags?: string[] | null;
  servingInfo?: string | null;
  leadTimeHours?: number | null;
  calories?: number | null;
  reviews?: ApiReview[];
  isAvailable?: boolean;
}

export interface ApiCategory {
  id: number | string;
  categoryName?: string | null;
  category_Name?: string | null;
  name?: string | null;
  categoryImageUrl?: string | null;
  imageUrl?: string | null;
  menuId?: number;
  productCount?: number;
  products?: ApiProduct[] | null;
}

/**
 * Customization choice.
 */
export interface ApiCustomizationChoice {
  label: string;
  extraPrice: number;
  labelAr?: string;
}

/**
 * Customization option.
 */
export interface ApiCustomizationOption {
  name: string;
  nameAr?: string;
  choices: ApiCustomizationChoice[];
  defaultChoice?: string;
}

/**
 * Legacy review shape used internally by storeHooks for normalisation.
 */
export interface ApiReview {
  id: number | string;
  reviewer: string;
  nameCustomer?: string;
  date: string;
  createdAt?: string;
  rating: number;
  comment: string;
  content?: string;
}

/**
 * Review item returned by GET /api/menu/{businessName}/products/{productId}/reviews
 * and the 201 Created response of POST to the same endpoint.
 */
export interface ApiReviewItem {
  reviewID: number;
  rating: number;
  nameCustomer: string;
  content: string;
  isAvailable: boolean;
  createdAt: string;
}

/**
 * Request body for POST /api/menu/{businessName}/products/{productId}/reviews
 */
export interface ApiReviewRequest {
  rating: number;
  nameCustomer: string;
  content: string;
}

/**
 * Enriched product details from GET /api/menu/{businessName}/products/{productId}
 */
export interface ApiProductDetails extends Omit<ApiProduct, 'ingredients'> {
  views?: number;
  ingredients?: Array<string | { id: number | string; name: string }>;
  customizations?: Array<{ id: number | string; name: string; price: number }>;
}

export interface ApiBusinessInfo {
  tenantId?: string | number | null;
  id?: string | number | null;
  businessName: string;
  displayBusinessName?: string | null;
  businessDescription?: string | null;
  businessIdentity?: ApiBusinessIdentity | null;
  header?: ApiStoreHeader | null;
  brandingFooter?: ApiBrandingFooter | null;
  whatsappOrderingEnabled?: boolean | null;
  whatsapp?: string | null;
  whatsappNumber?: string | null;
  minOrderAmount?: number | null;
  googleMapsReviewUrl?: string | null;
  address?: ApiAddressDetails | null;
  branches?: ApiBranch[] | null;
  workingHours?: ApiWorkingHoursObject | null;
  openClosedTimes?: ApiOpenClosedTime[] | null;
  isCurrentlyOpen?: boolean;
  isTemporarilyClosed?: boolean;
}

/**
 * Item in the paginated response from GET /api/menu/infos
 */
export interface ApiBusinessInfoItem {
  businessName: string;
  displayBusinessName?: string | null;
  businessDescription?: string | null;
  businessIdentity?: ApiBusinessIdentity | null;
  header?: ApiStoreHeader | null;
  address?: ApiAddressDetails | null;
  branches?: ApiBranch[] | null;
}

/**
 * Paginated businesses response from GET /api/menu/infos
 */
export interface ApiPaginatedBusinessInfos {
  items: ApiBusinessInfoItem[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface ApiBusinessMenu {
  tenantId?: string | number | null;
  id?: string | number | null;
  businessName: string;
  displayBusinessName?: string | null;
  businessDescription?: string | null;
  businessIdentity?: ApiBusinessIdentity | null;
  header?: ApiStoreHeader | null;
  brandingFooter?: ApiBrandingFooter | null;
  sliders?: ApiSlidersResponse | null;
  categories?: ApiCategory[] | null;
}

/**
 * Normalised store data used internally by the app after aggregation.
 * Not a direct API response shape.
 */
export interface StoreData {
  tenantId?: string | number | null;
  businessName: string;
  menuId: number;
  identity: ApiBusinessIdentity;
  header: ApiStoreHeader;
  sliders: ApiSlider[];
  categories: ApiCategory[];
  products: ApiProduct[];
}

/**
 * Complete normalized store data contract shared between SSR API fetchers and client store context.
 */
export interface CompleteStoreData {
  tenantId?: string | null;
  businessName: string;
  displayBusinessName: string;
  menuId: number;
  identity: ApiBusinessIdentity | null;
  header: ApiStoreHeader | null;
  brandingFooter?: ApiBrandingFooter | null;
  sliders: ApiSliderItem[] | null;
  sliderHeader: string | null;
  categories: ApiCategory[] | null;
  products: ApiProduct[] | null;
}