'use client';

import { Minus, Plus, SlidersHorizontal } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface TemplateQuantityControlProps {
  productName: string;
  qty: number;
  hasCustomizations?: boolean;
  unavailable?: boolean;
  variant?: 'default' | 'primary' | 'floating' | 'pill';
  pillLabel?: string;
  onAdd: () => void;
  onDecrement: () => void;
  onCustomize?: () => void;
}

export function TemplateQuantityControl({
  productName,
  qty,
  hasCustomizations = false,
  unavailable = false,
  variant = 'default',
  pillLabel,
  onAdd,
  onDecrement,
  onCustomize,
}: TemplateQuantityControlProps) {
  const t = useTranslations();

  if (unavailable) {
    return (
      <span className="inline-flex min-h-9 items-center rounded-xl bg-(--color-surface-subtle) px-2.5 text-xs font-semibold text-(--color-text-secondary) shrink-0">
        {t('templates.unavailable')}
      </span>
    );
  }

  // Products with customization groups always open the customize modal so required options are never skipped
  if (hasCustomizations && onCustomize) {
    return (
      <button
        type="button"
        aria-label={t('productCard.customizeSpecific', { name: productName })}
        onClick={onCustomize}
        className={`relative inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold transition-all cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) ${
          variant === 'floating'
            ? 'bg-(--color-surface)/96 text-(--color-text-primary) border border-(--color-border) shadow-lg backdrop-blur-md hover:border-(--color-primary)'
            : variant === 'primary' || qty > 0
              ? 'bg-(--color-primary) text-(--color-on-primary) shadow-xs hover:opacity-92'
              : 'border border-(--color-border) bg-(--color-surface-subtle) text-(--color-text-primary) hover:border-(--color-primary) hover:bg-(--color-primary) hover:text-(--color-on-primary)'
        }`}
      >
        <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {pillLabel ? (
          <span className="whitespace-nowrap">{pillLabel}</span>
        ) : (
          <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        )}
        {qty > 0 && (
          <span className="ms-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-black/20 px-1 text-[11px] font-extrabold tabular-nums">
            {qty}
          </span>
        )}
      </button>
    );
  }

  if (qty > 0) {
    return (
      <div
        className={`inline-flex shrink-0 items-center rounded-xl bg-(--color-primary) text-(--color-on-primary) shadow-xs ${
          variant === 'floating' ? 'shadow-lg ring-2 ring-(--color-surface)' : ''
        }`}
      >
        <button
          type="button"
          aria-label={t('cart.decreaseQuantity')}
          onClick={onDecrement}
          className="flex min-h-11 min-w-10 items-center justify-center rounded-s-xl transition-opacity hover:opacity-85 cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
        >
          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <span className="min-w-5 px-0.5 text-center text-xs font-extrabold tabular-nums">
          {qty}
        </span>
        <button
          type="button"
          aria-label={t('cart.increaseQuantity')}
          onClick={onAdd}
          className="flex min-h-11 min-w-10 items-center justify-center rounded-e-xl transition-opacity hover:opacity-85 cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      aria-label={t('productCard.addToCartSpecific', { name: productName })}
      onClick={onAdd}
      className={`inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 text-xs sm:text-sm font-bold transition-all cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) ${
        variant === 'floating'
          ? 'bg-(--color-surface)/96 text-(--color-primary) border border-(--color-border) shadow-lg backdrop-blur-md hover:bg-(--color-primary) hover:text-(--color-on-primary) hover:border-transparent'
          : variant === 'primary'
            ? 'bg-(--color-primary) text-(--color-on-primary) shadow-xs hover:opacity-92'
            : 'border border-(--color-border) bg-(--color-surface-subtle) text-(--color-text-primary) hover:border-(--color-primary) hover:bg-(--color-primary) hover:text-(--color-on-primary)'
      }`}
    >
      <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
      {pillLabel && <span className="whitespace-nowrap">{pillLabel}</span>}
    </button>
  );
}
