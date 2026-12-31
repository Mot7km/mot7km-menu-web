'use client';

import { useCallback, useMemo } from 'react';
import type { Product, ProductVariant } from '@/data/menu';
import { addItem, removeItem, updateQuantity } from '@/store/cartSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export function useTemplateCart() {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.cart.items);

  const qtyByProductId = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      const pid = item.product.id;
      map.set(pid, (map.get(pid) ?? 0) + item.quantity);
    }
    return map;
  }, [items]);

  const getProductQty = useCallback(
    (productId: string) => qtyByProductId.get(productId) ?? 0,
    [qtyByProductId]
  );

  const getVariantQty = useCallback(
    (productId: string, selectionKey: string, selectionValue: string) => {
      return items
        .filter(
          (item) =>
            item.product.id === productId &&
            item.selections?.[selectionKey] === selectionValue
        )
        .reduce((sum, item) => sum + item.quantity, 0);
    },
    [items]
  );

  const addSimpleProduct = useCallback(
    (product: Product) => {
      dispatch(addItem({ product, selections: {}, quantity: 1 }));
    },
    [dispatch]
  );

  const addVariantProduct = useCallback(
    (product: Product, selectionKey: string, variant: ProductVariant & { displayLabel?: string }) => {
      const value = variant.displayLabel || variant.label;
      dispatch(
        addItem({
          product,
          selections: { [selectionKey]: value },
          quantity: 1,
          unitPriceOverride: variant.price,
        })
      );
    },
    [dispatch]
  );

  const decrementSimpleProduct = useCallback(
    (productId: string) => {
      const target = items.find(
        (item) => item.product.id === productId && Object.keys(item.selections).length === 0
      ) || items.find((item) => item.product.id === productId);

      if (!target) return;
      if (target.quantity <= 1) dispatch(removeItem(target.id));
      else dispatch(updateQuantity({ itemId: target.id, delta: -1 }));
    },
    [dispatch, items]
  );

  const decrementVariantProduct = useCallback(
    (productId: string, selectionKey: string, selectionValue: string) => {
      const target = items.find(
        (item) =>
          item.product.id === productId &&
          item.selections?.[selectionKey] === selectionValue
      );
      if (!target) return;
      if (target.quantity <= 1) dispatch(removeItem(target.id));
      else dispatch(updateQuantity({ itemId: target.id, delta: -1 }));
    },
    [dispatch, items]
  );

  return {
    getProductQty,
    getVariantQty,
    addSimpleProduct,
    addVariantProduct,
    decrementSimpleProduct,
    decrementVariantProduct,
  };
}
