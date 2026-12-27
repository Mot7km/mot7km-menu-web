'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { X, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useLocale } from 'next-intl';
import {
  computeNumericTotalPrice,
  formatCurrencyPrice,
  type Product,
} from '@/data/menu';
import { CustomizationOptions } from '@/components/features/CustomizationOptions';
import { useAddToCart } from '@/store/hooks';
import { useStore } from '@/store/storeHooks';

interface QuickCustomizeModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
}

export function QuickCustomizeModal({
  product,
  isOpen,
  onClose,
}: QuickCustomizeModalProps) {
  const locale = useLocale();
  const isRTL = locale === 'ar';
  const addToCart = useAddToCart();
  const { currencyLabel } = useStore();

  const [selections, setSelections] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const unitPrice = computeNumericTotalPrice(product, selections);
  const totalAmount = unitPrice * quantity;

  const handleConfirm = () => {
    addToCart(product, selections, quantity);
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-100 flex items-end sm:items-center justify-center">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full sm:max-w-lg max-h-[88dvh] flex flex-col rounded-t-4xl sm:rounded-3xl bg-(--color-background) border border-(--color-border) shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between gap-3 p-4 sm:p-5 border-b border-(--color-border) bg-(--color-surface)">
          <div className="flex items-center gap-3 min-w-0">
            {product.image && (
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-(--color-surface-subtle)">
                <Image src={product.image} alt={product.name} fill className="object-cover" sizes="48px" />
              </div>
            )}
            <div className="min-w-0">
              <h3 className="font-bold text-sm sm:text-base text-(--color-text-primary) truncate">
                {product.name}
              </h3>
              <p className="text-xs font-bold text-(--color-primary)">
                {formatCurrencyPrice(unitPrice, currencyLabel)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isRTL ? 'إغلاق' : 'Close'}
            className="h-8 w-8 rounded-full bg-(--color-surface-subtle) flex items-center justify-center text-(--color-text-muted) hover:text-(--color-text-primary) cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          <CustomizationOptions
            product={product}
            onSelectionsChange={setSelections}
          />
        </div>

        <div className="p-4 sm:p-5 border-t border-(--color-border) bg-(--color-surface) flex items-center justify-between gap-3">
          <div className="flex items-center bg-(--color-surface-subtle) rounded-full border border-(--color-border) p-0.5">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              aria-label={isRTL ? 'تقليل' : 'Decrease'}
              className="w-8 h-8 flex items-center justify-center rounded-full text-(--color-text-muted) hover:text-(--color-text-primary) disabled:opacity-40 cursor-pointer"
            >
              <Minus size={15} />
            </button>
            <span className="font-bold text-sm min-w-7 text-center text-(--color-text-primary)">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label={isRTL ? 'زيادة' : 'Increase'}
              className="w-8 h-8 flex items-center justify-center rounded-full text-(--color-text-muted) hover:text-(--color-text-primary) cursor-pointer"
            >
              <Plus size={15} />
            </button>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 py-3 px-5 rounded-full bg-linear-to-r from-(--color-primary) to-(--color-accent) text-(--color-on-primary) font-bold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer active:scale-95 transition-transform"
          >
            <ShoppingBag size={16} />
            <span>
              {isRTL
                ? `+ أضف للسلة · ${formatCurrencyPrice(totalAmount, currencyLabel)}`
                : `+ Add to Cart · ${formatCurrencyPrice(totalAmount, currencyLabel)}`}
            </span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
