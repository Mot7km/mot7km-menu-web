'use client';

import { useState, useEffect, useRef } from 'react';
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
  initialVariantId?: string;
  isOpen: boolean;
  onClose: () => void;
}

export function QuickCustomizeModal({
  product,
  initialVariantId,
  isOpen,
  onClose,
}: QuickCustomizeModalProps) {
  const locale = useLocale();
  const isRTL = locale === 'ar';
  const addToCart = useAddToCart();
  const { currencyLabel } = useStore();

  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(() => {
    const variants = product.variants ?? [];
    if (!variants.length) return null;
    if (initialVariantId && variants.some((v) => v.id === initialVariantId)) {
      return initialVariantId;
    }
    return (variants.find((v) => v.isDefault) ?? variants[0]).id;
  });
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const dialog = dialogRef.current;
    dialog?.querySelector<HTMLElement>('button')?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialog) {
        const focusables = Array.from(
          dialog.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const variants = product.variants ?? [];
  const activeVariant = variants.find((v) => v.id === selectedVariantId) ?? variants[0] ?? null;
  const customizationExtras =
    computeNumericTotalPrice(product, selections) - computeNumericTotalPrice(product, {});
  const unitPrice = activeVariant
    ? activeVariant.price + Math.max(0, customizationExtras)
    : computeNumericTotalPrice(product, selections);
  const totalAmount = unitPrice * quantity;

  const handleConfirm = () => {
    const mergedSelections = activeVariant
      ? { ...selections, Size: isRTL ? activeVariant.labelAr || activeVariant.label : activeVariant.label }
      : selections;
    addToCart(product, mergedSelections, quantity, activeVariant ? unitPrice : undefined);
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
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-customize-title"
        className="relative z-10 w-full sm:max-w-lg max-h-[88dvh] flex flex-col rounded-t-4xl sm:rounded-3xl bg-(--color-background) border border-(--color-border) shadow-2xl overflow-hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="flex items-center justify-between gap-3 p-4 sm:p-5 border-b border-(--color-border) bg-(--color-surface)">
          <div className="flex items-center gap-3 min-w-0">
            {product.image && (
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-(--color-surface-subtle)">
                <Image src={product.image} alt={product.name} fill className="object-cover" sizes="48px" />
              </div>
            )}
            <div className="min-w-0">
              <h3 id="quick-customize-title" className="font-bold text-sm sm:text-base text-(--color-text-primary) truncate">
                {product.name}
              </h3>
              <p className="text-xs font-bold text-(--color-primary) tabular-nums">
                {formatCurrencyPrice(unitPrice, currencyLabel)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isRTL ? 'إغلاق' : 'Close'}
            className="focus-ring h-10 w-10 rounded-full bg-(--color-surface-subtle) flex items-center justify-center text-(--color-text-secondary) hover:text-(--color-text-primary) cursor-pointer shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4">
          {variants.length > 0 && (
            <div className="p-4 rounded-2xl bg-(--color-surface)/60 border border-(--color-border)/60">
              <h4 className="text-sm font-semibold text-(--color-text-primary) mb-2.5">
                {isRTL ? 'الحجم / الخيار' : 'Size / Option'}
              </h4>
              <div className="flex flex-wrap gap-2">
                {variants.map((variant) => {
                  const isSelected = activeVariant?.id === variant.id;
                  const label = isRTL ? variant.labelAr || variant.label : variant.label;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`focus-ring min-h-10 px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-(--color-primary) text-(--color-on-primary) shadow-xs'
                          : 'bg-(--color-surface) border border-(--color-border) text-(--color-text-secondary) hover:border-(--color-primary)'
                      }`}
                    >
                      {label} · {formatCurrencyPrice(variant.price, currencyLabel)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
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
              className="focus-ring w-10 h-10 flex items-center justify-center rounded-full text-(--color-text-secondary) hover:text-(--color-text-primary) disabled:opacity-40 cursor-pointer"
            >
              <Minus size={15} />
            </button>
            <span className="font-bold text-sm min-w-7 text-center text-(--color-text-primary) tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label={isRTL ? 'زيادة' : 'Increase'}
              className="focus-ring w-10 h-10 flex items-center justify-center rounded-full text-(--color-text-secondary) hover:text-(--color-text-primary) cursor-pointer"
            >
              <Plus size={15} />
            </button>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="focus-ring flex-1 min-h-12 py-3 px-5 rounded-full bg-(--color-primary) hover:bg-(--color-primary-dark) text-(--color-on-primary) font-bold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer active:scale-95 transition-[background-color,transform]"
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
