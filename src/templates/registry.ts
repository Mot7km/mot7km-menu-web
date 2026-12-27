import type { ApiTemplateOptions, MenuPlanTier, MenuTemplateId } from '@/lib/types/menuApi';
import type { TemplateRegistryEntry } from '@/templates/types';
import { FreeTextTemplate } from '@/templates/free/FreeTextTemplate';
import { FreeListTemplate } from '@/templates/free/FreeListTemplate';
import { FreeGridTemplate } from '@/templates/free/FreeGridTemplate';
import { ClassicTemplate } from '@/templates/classic/ClassicTemplate';
import { QsrTemplate } from '@/templates/qsr/QsrTemplate';
import { CompactListTemplate } from '@/templates/compact/CompactListTemplate';
import { DineInTemplate } from '@/templates/dining/DineInTemplate';
import { CafeTemplate } from '@/templates/cafe/CafeTemplate';
import { JuiceTemplate } from '@/templates/juice/JuiceTemplate';
import { BakeryTemplate } from '@/templates/bakery/BakeryTemplate';

export const MENU_TEMPLATE_REGISTRY: Record<MenuTemplateId, TemplateRegistryEntry> = {
  // Free Tier (3 basic templates)
  free_text: {
    id: 'free_text',
    minPlan: 'free',
    nameKey: 'free_text',
    defaultOptions: { showImages: false, showPromoBanner: false },
    component: FreeTextTemplate,
  },
  free_list: {
    id: 'free_list',
    minPlan: 'free',
    nameKey: 'free_list',
    defaultOptions: { showImages: true, showPromoBanner: false },
    component: FreeListTemplate,
  },
  free_grid: {
    id: 'free_grid',
    minPlan: 'free',
    nameKey: 'free_grid',
    defaultOptions: { showImages: true, showPromoBanner: false },
    component: FreeGridTemplate,
  },

  // Starter Tier (Classic current + QSR + Compact)
  classic: {
    id: 'classic',
    minPlan: 'starter',
    nameKey: 'classic',
    defaultOptions: { showImages: true, showPromoBanner: true },
    component: ClassicTemplate,
  },
  qsr: {
    id: 'qsr',
    minPlan: 'starter',
    nameKey: 'qsr',
    defaultOptions: { showImages: true, showPromoBanner: true },
    component: QsrTemplate,
  },
  compact: {
    id: 'compact',
    minPlan: 'starter',
    nameKey: 'compact',
    defaultOptions: { showImages: false, showPromoBanner: false },
    component: CompactListTemplate,
  },

  // Pro Brand Tier (4 specialized brand templates)
  dining: {
    id: 'dining',
    minPlan: 'pro_brand',
    nameKey: 'dining',
    defaultOptions: { variant: 'casual', showImages: true, showPromoBanner: false },
    component: DineInTemplate,
  },
  cafe: {
    id: 'cafe',
    minPlan: 'pro_brand',
    nameKey: 'cafe',
    defaultOptions: { showImages: true, showPromoBanner: false },
    component: CafeTemplate,
  },
  juice: {
    id: 'juice',
    minPlan: 'pro_brand',
    nameKey: 'juice',
    defaultOptions: { showImages: true, showPromoBanner: false },
    component: JuiceTemplate,
  },
  bakery: {
    id: 'bakery',
    minPlan: 'pro_brand',
    nameKey: 'bakery',
    defaultOptions: { showImages: true, showPromoBanner: false, showPreorderNotice: true },
    component: BakeryTemplate,
  },
};

export const MENU_TEMPLATE_IDS = Object.keys(MENU_TEMPLATE_REGISTRY) as MenuTemplateId[];

export function isValidTemplateId(value: string | null | undefined): value is MenuTemplateId {
  if (!value) return false;
  return Object.prototype.hasOwnProperty.call(MENU_TEMPLATE_REGISTRY, value);
}

/**
 * Resolves the effective template entry for a tenant.
 * Uses `?previewTemplate=<id>` when valid, otherwise `identity.templateId`.
 * Falls back to `classic` for existing/paid menus and `free_list` for explicitly free menus
 * with no template chosen yet.
 */
export function resolveMenuTemplate(
  rawTemplateId: string | null | undefined,
  previewTemplateId: string | null | undefined,
  isFreePlan: boolean
): TemplateRegistryEntry {
  if (isValidTemplateId(previewTemplateId)) {
    return MENU_TEMPLATE_REGISTRY[previewTemplateId];
  }

  if (isValidTemplateId(rawTemplateId)) {
    return MENU_TEMPLATE_REGISTRY[rawTemplateId];
  }

  // Backward-compatible safe fallback: keep existing stores on 'classic' until backend assigns templateId
  const fallbackId: MenuTemplateId = isFreePlan ? 'free_list' : 'classic';
  return MENU_TEMPLATE_REGISTRY[fallbackId];
}

export function mergeTemplateOptions(
  defaults: ApiTemplateOptions,
  overrides?: ApiTemplateOptions | null
): ApiTemplateOptions {
  if (!overrides) return defaults;
  return {
    ...defaults,
    ...Object.fromEntries(
      Object.entries(overrides).filter(([, value]) => value !== undefined && value !== null)
    ),
  };
}

export function getTemplatesForPlan(plan: MenuPlanTier): TemplateRegistryEntry[] {
  const rank: Record<MenuPlanTier, number> = { free: 0, starter: 1, pro_brand: 2 };
  const currentRank = rank[plan];
  return Object.values(MENU_TEMPLATE_REGISTRY).filter((entry) => rank[entry.minPlan] <= currentRank);
}
