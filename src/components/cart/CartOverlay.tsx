'use client';

import React, { useEffect, useRef, useCallback, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useLocale } from 'next-intl';
import { ShoppingBag, ArrowRight, ArrowLeft } from 'lucide-react';
import { useAppDispatch, useCartSummary, useCartDrawer } from '@/store/hooks';
import { syncTenantCart, setDrawerOpen } from '@/store/cartSlice';
import { extractBusinessNameFromPath } from '@/hooks/useLocale';
import { useStore } from '@/store/storeHooks';
import { formatCurrencyPrice } from '@/data/menu';

const CartDrawer = dynamic(
  () => import('./CartDrawer').then((m) => m.CartDrawer),
  { ssr: false }
);

export function CartOverlay() {
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const locale = useLocale();
  const isRTL = locale === 'ar';
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const {
    tenantId,
    businessName: storeBusinessName,
    whatsappOrderingEnabled,
    whatsappNumber,
    brandingFooter,
    currencyLabel,
  } = useStore();
  const isFreePlan = brandingFooter?.mode === 'promo_banner';
  const canSendWhatsApp = Boolean(
    !isFreePlan && whatsappOrderingEnabled && whatsappNumber?.trim()
  );

  const currentBusinessName = useMemo(
    () => extractBusinessNameFromPath(pathname) ?? (storeBusinessName || null),
    [pathname, storeBusinessName]
  );

  const effectiveTenantKey = useMemo(() => {
    if (!currentBusinessName) return null;
    if (tenantId && storeBusinessName.toLowerCase() === currentBusinessName.toLowerCase()) {
      return tenantId;
    }
    return currentBusinessName;
  }, [currentBusinessName, tenantId, storeBusinessName]);

  // Synchronize tenant with Redux + localStorage cart
  useEffect(() => {
    dispatch(
      syncTenantCart({
        businessName: currentBusinessName,
        tenantKey: effectiveTenantKey,
      })
    );
  }, [currentBusinessName, effectiveTenantKey, dispatch]);

  // Close the cart drawer immediately on navigation
  useEffect(() => {
    dispatch(setDrawerOpen(false));
  }, [pathname, dispatch]);

  const { itemCount, totalPrice } = useCartSummary();
  const {
    items,
    isDrawerOpen,
    setIsDrawerOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCartDrawer();

  const closeLockRef = useRef(false);
  const closeLockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (itemCount === 0 && isDrawerOpen) {
      setIsDrawerOpen(false);
    }
  }, [itemCount, isDrawerOpen, setIsDrawerOpen]);

  const handleClose = useCallback(() => {
    setIsDrawerOpen(false);
    closeLockRef.current = true;
    if (closeLockTimerRef.current) clearTimeout(closeLockTimerRef.current);
    closeLockTimerRef.current = setTimeout(() => {
      closeLockRef.current = false;
    }, 400);
  }, [setIsDrawerOpen]);

  const handleOpen = useCallback(() => {
    if (closeLockRef.current) return;
    setIsDrawerOpen(true);
  }, [setIsDrawerOpen]);

  useEffect(() => {
    return () => {
      if (closeLockTimerRef.current) clearTimeout(closeLockTimerRef.current);
    };
  }, []);

  const isStorePage = Boolean(currentBusinessName);

  if (!isStorePage || (itemCount === 0 && !isDrawerOpen)) {
    return null;
  }

  const hasPromoBanner = brandingFooter?.mode === 'promo_banner';
  const barBottomClass = hasPromoBanner ? 'bottom-13.5' : 'bottom-3';

  return (
    <>
      {/* Floating Bottom Cart Bar */}
      {!isDrawerOpen && itemCount > 0 && (
        <div
          className={`fixed ${barBottomClass} inset-x-0 z-40 px-3 sm:px-6 pointer-events-none`}
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          <div className="mx-auto max-w-2xl pointer-events-auto">
            <button
              type="button"
              onClick={handleOpen}
              className="focus-ring w-full min-h-13 flex items-center justify-between gap-3 rounded-2xl bg-(--color-primary) hover:bg-(--color-primary-dark) px-4 py-3 text-(--color-on-primary) shadow-[0_10px_35px_rgba(0,0,0,0.22)] active:scale-[0.99] transition-[background-color,transform] cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/20">
                  <ShoppingBag size={17} />
                </span>
                <span className="font-bold text-sm sm:text-base truncate">
                  {isRTL
                    ? `السلة (${itemCount}) · ${formatCurrencyPrice(totalPrice, currencyLabel)}`
                    : `Cart (${itemCount}) · ${formatCurrencyPrice(totalPrice, currencyLabel)}`}
                </span>
              </div>

              <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-black/20 px-3 py-1.5 text-xs font-extrabold">
                <span>
                  {canSendWhatsApp
                    ? isRTL
                      ? 'إتمام الطلب'
                      : 'Checkout'
                    : isRTL
                      ? 'عرض السلة'
                      : 'View Cart'}
                </span>
                <ArrowIcon size={14} />
              </span>
            </button>
          </div>
        </div>
      )}

      <CartDrawer
        isOpen={isDrawerOpen}
        onClose={handleClose}
        items={items}
        totalPrice={totalPrice}
        updateQuantity={updateQuantity}
        removeFromCart={removeFromCart}
        clearCart={clearCart}
      />
    </>
  );
}
