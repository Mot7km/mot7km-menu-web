import { parseNumericPrice, type Product, type ProductVariant } from '@/data/menu';

const SIZE_GROUP_PATTERN = /^(size|sizes|volume|weight|pack|box|unit|الحجم|المقاس|الوزن|الكمية|الوحدة)$/i;
const ICED_PATTERN = /(iced|ice|cold|frappe|smoothie|shake|mojito|juice|بارد|مثلج|آيس|ايس|سموذي|عصير|موهيتو|شيك)/i;
const HOT_PATTERN = /(hot|espresso|latte|cappuccino|americano|mocha|tea|turkish|ساخن|حار|إسبريسو|اسبريسو|لاتيه|كابتشينو|شاي|قهوة)/i;
const DESSERT_PATTERN = /(dessert|cake|cookie|pastry|sweet|waffle|crepe|croissant|bakery|حلويات|كيك|تورت|كوكيز|كرواسون|وافل|مخبوز)/i;

/**
 * Returns explicit product variants if provided by the backend,
 * otherwise derives safe fallback variants from size/weight customization options
 * so Cafe / Juice / Bakery / Compact templates remain functional before API rollout.
 */
export function getEffectiveVariants(
  product: Product,
  locale: string
): Array<ProductVariant & { displayLabel: string }> {
  if (Array.isArray(product.variants) && product.variants.length > 0) {
    return product.variants.map((v) => ({
      ...v,
      displayLabel: locale === 'ar' ? v.labelAr || v.label : v.label,
    }));
  }

  const basePrice = parseNumericPrice(product.price);
  const sizeGroup = product.customizationOptions?.find((opt) =>
    SIZE_GROUP_PATTERN.test(opt.name.trim())
  );

  if (!sizeGroup || !sizeGroup.choices.length) return [];

  return sizeGroup.choices.map((choice, idx) => ({
    id: `${product.id}-opt-${idx}`,
    label: choice.label,
    price: basePrice + (choice.extraPrice || 0),
    isDefault: choice.label === sizeGroup.defaultChoice || idx === 0,
    sortOrder: idx + 1,
    displayLabel: choice.label,
  }));
}

export function groupProductsByCategory(
  products: Product[],
  uncategorizedLabel: string
): Array<{ category: string; items: Product[] }> {
  const map = new Map<string, Product[]>();
  for (const product of products) {
    const key = product.category?.trim() || uncategorizedLabel;
    const list = map.get(key);
    if (list) list.push(product);
    else map.set(key, [product]);
  }
  return Array.from(map.entries()).map(([category, items]) => ({ category, items }));
}

export function inferTempBucket(product: Product): 'hot' | 'iced' | 'desserts' | 'other' {
  if (product.tempTag === 'hot') return 'hot';
  if (product.tempTag === 'iced') return 'iced';

  const haystack = `${product.category ?? ''} ${product.name ?? ''}`;
  if (DESSERT_PATTERN.test(haystack)) return 'desserts';
  if (ICED_PATTERN.test(haystack)) return 'iced';
  if (HOT_PATTERN.test(haystack)) return 'hot';
  return 'other';
}

export function hasExtraCustomizationsBeyondSize(product: Product): boolean {
  const groups = product.customizationOptions ?? [];
  if (!groups.length) return false;
  if (Array.isArray(product.variants) && product.variants.length > 0) {
    return true;
  }
  return groups.some((opt) => !SIZE_GROUP_PATTERN.test(opt.name.trim()));
}

export function getDiscountPercent(price: string | number, compareAtPrice?: number | null): number | null {
  const current = parseNumericPrice(price);
  if (!compareAtPrice || compareAtPrice <= current || current <= 0) return null;
  return Math.round(((compareAtPrice - current) / compareAtPrice) * 100);
}
