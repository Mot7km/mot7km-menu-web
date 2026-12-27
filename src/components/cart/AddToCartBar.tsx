'use client';

import React from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { ShoppingBag, Minus, Plus } from 'lucide-react';
import { formatCurrencyPrice } from '@/data/menu';
import { useStore } from '@/store/storeHooks';

interface AddToCartBarProps {
  basePrice: number;
  extraTotal: number;
  quantity: number;
  isAvailable?: boolean;
  onQuantityChange: (newQuantity: number) => void;
  onAddToCart: () => void;
}

export function AddToCartBar({
  basePrice,
  extraTotal,
  quantity,
  isAvailable = true,
  onQuantityChange,
  onAddToCart,
}: AddToCartBarProps) {
  const t = useTranslations('productPage');
  const locale = useLocale();
  const isRTL = locale === 'ar';
  const { brandingFooter, currencyLabel } = useStore();

  const total = (basePrice + extraTotal) * quantity;
  const bottomOffsetClass =
    brandingFooter?.mode === 'promo_banner' ? 'bottom-11.5' : 'bottom-0';

  return (
    <div
      className={`fixed ${bottomOffsetClass} left-0 right-0 z-40 
        bg-(--color-surface)/92 backdrop-blur-xl 
        border-t border-(--color-border)/60 
        p-4 sm:p-5 md:p-6 
        shadow-[0_-20px_60px_rgba(0,0,0,0.12)] 
        animate-slide-up`}
      style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom, 0px))' }}
    >
      <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3 md:gap-4">
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-(--color-primary)/10 text-(--color-primary)">
            <ShoppingBag size={18} />
          </div>
          <div className="flex flex-col">
            <span className="text-(--color-text-secondary) text-xs sm:text-sm font-medium tracking-wide">
              {t('total')}
            </span>
            <span className="font-api font-bold text-2xl sm:text-3xl text-(--color-text-primary) leading-tight">
              {formatCurrencyPrice(total, currencyLabel)}
            </span>
          </div>
        </div>

        {!isAvailable ? (
          <span className="rounded-full bg-rose-500/15 border border-rose-500/30 px-4 py-2 text-xs sm:text-sm font-bold text-rose-600 dark:text-rose-400">
            {isRTL ? 'غير متاح حالياً' : 'Currently Unavailable'}
          </span>
        ) : (
          <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
            <div className="flex items-center bg-(--color-surface-subtle) rounded-full border border-(--color-border) p-0.5 shadow-sm">
              <button
                onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
                className="w-9 h-9 flex items-center justify-center rounded-full 
                  hover:bg-(--color-surface) active:scale-90 
                  text-(--color-text-muted) hover:text-(--color-text-primary)
                  transition-all duration-200 cursor-pointer
                  disabled:opacity-40 disabled:cursor-not-allowed"
                aria-label={t('decreaseQuantity')}
                disabled={quantity <= 1}
              >
                <Minus size={16} />
              </button>
              <span className="font-bold text-base min-w-8 text-center text-(--color-text-primary) select-none">
                {quantity}
              </span>
              <button
                onClick={() => onQuantityChange(quantity + 1)}
                className="w-9 h-9 flex items-center justify-center rounded-full 
                  hover:bg-(--color-surface) active:scale-90 
                  text-(--color-text-muted) hover:text-(--color-text-primary)
                  transition-all duration-200 cursor-pointer"
                aria-label={t('increaseQuantity')}
              >
                <Plus size={16} />
              </button>
            </div>

            <button
              type="button"
              onClick={onAddToCart}
              className="focus-ring flex min-h-12 items-center gap-2 
                bg-(--color-primary) hover:bg-(--color-primary-dark)
                text-(--color-on-primary) font-bold 
                px-5 sm:px-7 py-3 sm:py-3.5 
                rounded-full 
                shadow-(--shadow-card) 
                hover:shadow-(--shadow-card-hover) 
                active:scale-95 
                transition-[background-color,transform,box-shadow] duration-200 
                cursor-pointer"
            >
              <ShoppingBag size={20} className="sm:size-5.5" />
              <span className="hidden sm:inline text-base">
                + {t('addToCart')}
              </span>
              <span className="sm:hidden text-sm">
                + {t('addToCart')}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
