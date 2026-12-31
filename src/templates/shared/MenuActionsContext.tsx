'use client';

import { createContext, useContext } from 'react';
import type { Product } from '@/data/menu';

export interface MenuActionsContextValue {
  previewMode: boolean;
  onOpenProduct?: (productId: string) => void;
  onQuickCustomize?: (product: Product, initialVariantId?: string) => void;
}

export const MenuActionsContext = createContext<MenuActionsContextValue>({
  previewMode: false,
});

export function useMenuActions(): MenuActionsContextValue {
  return useContext(MenuActionsContext);
}
