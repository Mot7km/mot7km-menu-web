'use client';

import React, { createContext, useContext } from 'react';
import type { CompleteStoreData } from '@/store/menuApi';
import { useStoreStateCalculation, type StoreState } from '@/store/useStoreState';
import { CartOverlay } from '@/components/cart/CartOverlay';
import { ReviewBoostPrompt } from '@/components/features/ReviewBoostPrompt';

export const StoreContext = createContext<StoreState | null>(null);

const FALLBACK_STORE_STATE: StoreState = {
  loading: false,
  storeNotFound: false,
  tenantId: '',
  businessName: '',
  displayBusinessName: '',
  menuId: 0,
  identity: null,
  header: null,
  brandingFooter: null,
  whatsappOrderingEnabled: false,
  whatsappNumber: '',
  minOrderAmount: 0,
  googleMapsReviewUrl: null,
  currencyLabel: 'ج.م',
  branches: [],
  activeBranchId: null,
  setActiveBranchId: () => {},
  currentBranch: null,
  sliders: [],
  sliderHeader: null,
  categories: [],
  products: [],
  storeInfo: {
    name: '',
    nameAr: '',
    phone: '',
    address: '',
    addressAr: '',
    workingHours: [],
    socials: [],
  },
  promoCards: [],
  refresh: async () => {},
};

export function StoreProvider({
  data,
  children,
}: {
  data?: CompleteStoreData | null;
  children: React.ReactNode;
}) {
  const storeState = useStoreStateCalculation(data);
  return (
    <StoreContext.Provider value={storeState}>
      {children}
      <CartOverlay />
      <ReviewBoostPrompt />
    </StoreContext.Provider>
  );
}

export const InitialStoreProvider = StoreProvider;

export function useStore(): StoreState {
  const context = useContext(StoreContext);
  return context || FALLBACK_STORE_STATE;
}

export function useInitialStoreContext(): StoreState | null {
  return useContext(StoreContext);
}

export type { StoreState } from '@/store/useStoreState';
