import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { computeNumericTotalPrice, type Product } from '@/data/menu';

export interface CartItem {
  id: string;
  product: Product;
  selections: Record<string, string>;
  quantity: number;
  totalPrice: number;
}

interface CartState {
  businessName: string | null;
  tenantKey: string | null;
  items: CartItem[];
  isDrawerOpen: boolean;
}

const initialState: CartState = {
  businessName: null,
  tenantKey: null,
  items: [],
  isDrawerOpen: false,
};

function generateCartItemId(productId: string, selections: Record<string, string>) {
  const sortedEntries = Object.entries(selections)
    .sort(([first], [second]) => first.localeCompare(second))
    .map(([key, value]) => `${key}:${value}`)
    .join('|');

  return `${productId}-${sortedEntries}`;
}

export function getCartStorageKey(tenantKey: string): string {
  return `mot7km_cart_${tenantKey}`;
}

export function loadPersistedCart(tenantKey: string): CartItem[] {
  if (typeof window === 'undefined' || !tenantKey) return [];
  try {
    const raw = window.localStorage.getItem(getCartStorageKey(tenantKey));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is CartItem =>
        Boolean(entry && entry.id && entry.product && typeof entry.quantity === 'number' && entry.quantity > 0)
    );
  } catch {
    return [];
  }
}

export function savePersistedCart(tenantKey: string | null, items: CartItem[]): void {
  if (typeof window === 'undefined' || !tenantKey) return;
  try {
    if (items.length === 0) {
      window.localStorage.removeItem(getCartStorageKey(tenantKey));
    } else {
      window.localStorage.setItem(getCartStorageKey(tenantKey), JSON.stringify(items));
    }
  } catch {
    // Ignore storage quota errors
  }
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem: (
      state,
      action: PayloadAction<{
        product: Product;
        selections: Record<string, string>;
        quantity: number;
        unitPriceOverride?: number;
      }>
    ) => {
      const { product, selections, quantity, unitPriceOverride } = action.payload;
      const itemId = generateCartItemId(product.id, selections);
      const existingItem = state.items.find((item) => item.id === itemId);

      if (existingItem) {
        existingItem.quantity += quantity;
        savePersistedCart(state.tenantKey, state.items);
        return;
      }

      const price =
        typeof unitPriceOverride === 'number' && Number.isFinite(unitPriceOverride)
          ? unitPriceOverride
          : computeNumericTotalPrice(product, selections);
      state.items.push({
        id: itemId,
        product,
        selections: { ...selections },
        quantity,
        totalPrice: price,
      });
      savePersistedCart(state.tenantKey, state.items);
    },
    removeItem: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
      savePersistedCart(state.tenantKey, state.items);
    },
    updateQuantity: (state, action: PayloadAction<{ itemId: string; delta: number }>) => {
      const item = state.items.find((entry) => entry.id === action.payload.itemId);
      if (item) {
        item.quantity = Math.max(1, item.quantity + action.payload.delta);
        savePersistedCart(state.tenantKey, state.items);
      }
    },
    clearCart: (state) => {
      state.items = [];
      state.isDrawerOpen = false;
      savePersistedCart(state.tenantKey, state.items);
    },
    setDrawerOpen: (state, action: PayloadAction<boolean>) => {
      state.isDrawerOpen = action.payload;
    },
    syncTenantCart: (
      state,
      action: PayloadAction<{ businessName: string | null; tenantKey: string | null }>
    ) => {
      const { businessName, tenantKey } = action.payload;
      if (state.businessName !== businessName || state.tenantKey !== tenantKey) {
        state.businessName = businessName;
        state.tenantKey = tenantKey;
        state.items = tenantKey ? loadPersistedCart(tenantKey) : [];
        state.isDrawerOpen = false;
      }
    },
  },
});

export const { addItem, removeItem, updateQuantity, clearCart, setDrawerOpen, syncTenantCart } =
  cartSlice.actions;
export default cartSlice.reducer;
