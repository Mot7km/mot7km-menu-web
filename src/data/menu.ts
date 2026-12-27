// src/data/menu.ts

export interface Review {
  reviewer: string;
  date: string;
  rating: number; // 1–5
  comment: string;
}

export interface CustomizationChoice {
  label: string;
  extraPrice: number;
}

export interface CustomizationOption {
  name: string;
  choices: CustomizationChoice[];
  defaultChoice?: string;
}

export interface ProductVariant {
  id: string;
  label: string;
  labelAr?: string;
  price: number;
  isDefault?: boolean;
  sortOrder?: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: string;
  compareAtPrice?: number | null;
  rating: string;
  image: string;
  featured?: boolean;
  isChefChoice?: boolean;
  isAvailable?: boolean;
  category?: string;
  categoryId?: number;
  ingredients?: string[];
  dietaryTags?: string[];
  tempTag?: 'hot' | 'iced' | 'neutral';
  servingInfo?: string;
  leadTimeHours?: number;
  calories?: number;
  variants?: ProductVariant[];
  customizationOptions?: CustomizationOption[];
  reviews?: Review[];
}

/**
 * Parses a price string like "120", "120.50 ج.م", or "$12.50" into a finite number.
 */
export function parseNumericPrice(price: string | number | null | undefined): number {
  if (typeof price === 'number') {
    return Number.isFinite(price) ? price : 0;
  }
  if (!price) return 0;
  const normalized = String(price).replace(/,/g, '').replace(/[^0-9.]/g, '');
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Formats a numeric price cleanly using the store's currency label.
 */
export function formatCurrencyPrice(amount: number, currencyLabel = 'ج.م'): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const formatted = Number.isInteger(safe) ? String(safe) : safe.toFixed(2);
  return `${formatted} ${currencyLabel}`;
}

export const computeNumericTotalPrice = (
  product: Product,
  selections: Record<string, string>
): number => {
  const numericPrice = parseNumericPrice(product.price);
  let extraTotal = 0;

  if (product.customizationOptions) {
    for (const option of product.customizationOptions) {
      const selectedLabel = selections[option.name];
      if (selectedLabel) {
        const found = option.choices.find((c) => c.label === selectedLabel);
        if (found) extraTotal += found.extraPrice;
      }
    }
  }

  return numericPrice + extraTotal;
};

export const computeTotalPrice = (
  product: Product,
  selections: Record<string, string>,
  currencyLabel = 'ج.م'
): string => {
  return formatCurrencyPrice(computeNumericTotalPrice(product, selections), currencyLabel);
};
