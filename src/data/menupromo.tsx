// src/data/menupromo.tsx
import type { ApiSliderLinkedItem } from '@/lib/types/menuApi';

export interface PromoCardData {
  id: number;
  title: string;
  description?: string;
  badge?: string;
  image: string;
  gradient: string;
  backgroundColor?: string;
  textColor: string;
  badgeColor?: string;
  badgeBg?: string;
  hasIcon?: boolean;
  linkedItem?: ApiSliderLinkedItem | number | string | null;
  linkedProductId?: number | string | null;
  linkedCategoryId?: number | string | null;
  linkedCategoryName?: string | null;
}
