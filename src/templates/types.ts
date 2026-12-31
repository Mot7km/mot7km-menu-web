import type { ComponentType } from 'react';
import type { ApiTemplateOptions, MenuPlanTier, MenuTemplateId } from '@/lib/types/menuApi';
import type { Product } from '@/data/menu';
import type { PromoCardData } from '@/data/menupromo';

export type { MenuPlanTier, MenuTemplateId };

export interface TemplateCategoryItem {
  id: string;
  label: string;
  image: string;
}

export interface TemplateViewProps {
  categories: TemplateCategoryItem[];
  allProducts: Product[];
  filteredProducts: Product[];
  activeCategory: string;
  onSelectCategory: (id: string) => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  promoCards: PromoCardData[];
  sliderHeader: string | null;
  onSelectLinkedItem: (card: PromoCardData) => void;
  loading: boolean;
  currencyLabel: string;
  options: ApiTemplateOptions;
  onOpenProduct: (productId: string) => void;
  onQuickCustomize: (product: Product, initialVariantId?: string) => void;
}

export interface TemplateRegistryEntry {
  id: MenuTemplateId;
  minPlan: MenuPlanTier;
  nameKey: string;
  defaultOptions: ApiTemplateOptions;
  component: ComponentType<TemplateViewProps>;
}
