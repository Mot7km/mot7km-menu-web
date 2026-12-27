'use client';

import React, { useMemo, useEffect, useRef, useState } from 'react';
import {
  ShoppingBag,
  X,
  Trash2,
  Minus,
  Plus,
  Utensils,
  PackageCheck,
  Bike,
  AlertCircle,
} from 'lucide-react';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';
import { usePathname } from 'next/navigation';
import { formatCurrencyPrice } from '@/data/menu';
import { useStore } from '@/store/storeHooks';
import { trackMenuEvent } from '@/lib/analytics';
import { WhatsAppIcon } from '@/components/icons';
import { useUrlSearchParam } from '@/hooks/useClientSnapshot';

type OrderType = 'dine_in' | 'takeaway' | 'delivery';

interface CartItem {
  id: string;
  product: { id: string; name: string; image: string };
  selections: Record<string, string>;
  totalPrice: number;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  totalPrice: number;
  updateQuantity: (id: string, delta: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
}

export function normalizeWhatsappPhone(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.startsWith('00')) return digits.slice(2);
  if (digits.startsWith('0') && digits.length === 11) {
    return `20${digits.slice(1)}`;
  }
  if (digits.length === 10 && digits.startsWith('1')) {
    return `20${digits}`;
  }
  return digits;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  totalPrice,
  updateQuantity,
  removeFromCart,
  clearCart,
}: CartDrawerProps) {
  const t = useTranslations();
  const locale = useLocale();
  const isRTL = locale === 'ar';
  const pathname = usePathname();

  const {
    tenantId,
    businessName,
    displayBusinessName,
    brandingFooter,
    whatsappOrderingEnabled,
    whatsappNumber,
    minOrderAmount,
    currencyLabel,
    currentBranch,
  } = useStore();

  const [orderType, setOrderType] = useState<OrderType>('dine_in');
  const [tableNumberOverride, setTableNumberOverride] = useState<string | null>(null);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const urlTableParam = useUrlSearchParam('table');
  const tableNumber = tableNumberOverride ?? urlTableParam ?? '';

  const groupedItems = useMemo(() => {
    const map = new Map<
      string,
      {
        product: CartItem['product'];
        selections: Record<string, string>;
        unitPrice: number;
        quantity: number;
        itemIds: string[];
      }
    >();

    items.forEach((item) => {
      const key = `${item.product.id}-${JSON.stringify(
        Object.keys(item.selections)
          .sort()
          .reduce((acc, k) => ({ ...acc, [k]: item.selections[k] }), {})
      )}`;
      if (map.has(key)) {
        const group = map.get(key)!;
        group.quantity += item.quantity;
        group.itemIds.push(item.id);
      } else {
        map.set(key, {
          product: item.product,
          selections: item.selections,
          unitPrice: item.totalPrice,
          quantity: item.quantity,
          itemIds: [item.id],
        });
      }
    });

    return Array.from(map.values());
  }, [items]);

  const removeGroup = (group: (typeof groupedItems)[0]) => {
    group.itemIds.forEach((id) => removeFromCart(id));
  };

  const handleQuantityChange = (group: (typeof groupedItems)[0], delta: number) => {
    const firstId = group.itemIds[0];
    if (delta > 0) {
      updateQuantity(firstId, 1);
    } else if (group.quantity > 1) {
      updateQuantity(firstId, -1);
    } else {
      removeGroup(group);
    }
  };

  const CLOSE_DURATION = 380;
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [isVisible, setIsVisible] = useState(isOpen);
  const prevPathnameRef = useRef(pathname);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) setIsVisible(true);
  }

  // Body scroll lock, Escape close, focus trap, and focus restore
  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const dialog = dialogRef.current;
    dialog?.querySelector<HTMLElement>('button, input, textarea')?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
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
        if (e.shiftKey) {
          if (document.activeElement === first || !dialog.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !dialog.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      const isNavigation = prevPathnameRef.current !== pathname;
      prevPathnameRef.current = pathname;
      if (isNavigation) {
        setIsVisible(false);
      } else {
        const timer = setTimeout(() => setIsVisible(false), CLOSE_DURATION);
        return () => clearTimeout(timer);
      }
    }
  }, [isOpen, pathname]);

  const isBelowMinOrder =
    orderType === 'delivery' && minOrderAmount > 0 && totalPrice < minOrderAmount;
  const remainingForMin = Math.max(0, minOrderAmount - totalPrice);
  const isFreePlan = brandingFooter?.mode === 'promo_banner';
  const normalizedPhone = normalizeWhatsappPhone(whatsappNumber);
  const canSendWhatsApp = Boolean(
    !isFreePlan && whatsappOrderingEnabled && normalizedPhone
  );

  const handleSendWhatsApp = () => {
    setFormError(null);

    if (items.length === 0 || !canSendWhatsApp) return;

    if (orderType === 'delivery') {
      if (isBelowMinOrder) {
        setFormError(
          isRTL
            ? `الحد الأدنى لطلبات الديليفري هو ${formatCurrencyPrice(minOrderAmount, currencyLabel)}`
            : `Minimum delivery order is ${formatCurrencyPrice(minOrderAmount, currencyLabel)}`
        );
        return;
      }
      if (!deliveryAddress.trim()) {
        setFormError(
          isRTL ? 'يرجى إدخال عنوان التوصيل' : 'Please enter your delivery address'
        );
        return;
      }
    }

    if (!normalizedPhone) {
      setFormError(
        isRTL
          ? 'رقم الواتساب غير متوفر لهذا المتجر حالياً'
          : 'WhatsApp number is not configured for this store'
      );
      return;
    }

    const storeTitle = displayBusinessName || businessName;
    const orderTypeLabel =
      orderType === 'dine_in'
        ? isRTL
          ? `صالة${tableNumber.trim() ? ` (ترابيزة ${tableNumber.trim()})` : ''}`
          : `Dine-in${tableNumber.trim() ? ` (Table ${tableNumber.trim()})` : ''}`
        : orderType === 'takeaway'
          ? isRTL
            ? 'تيك أواي'
            : 'Takeaway'
          : isRTL
            ? 'ديليفري'
            : 'Delivery';

    const itemLines = groupedItems.map((g) => {
      const opts = Object.entries(g.selections)
        .map(([k, v]) => `${k}: ${v}`)
        .join('، ');
      const lineTotal = formatCurrencyPrice(g.unitPrice * g.quantity, currencyLabel);
      return `• ${g.quantity}× ${g.product.name}${opts ? ` (${opts})` : ''} — ${lineTotal}`;
    });

    const msgLines = [
      isRTL ? `*طلب جديد — ${storeTitle}*` : `*New Order — ${storeTitle}*`,
      currentBranch?.name ? `${isRTL ? 'الفرع' : 'Branch'}: ${currentBranch.name}` : '',
      `${isRTL ? 'نوع الطلب' : 'Order Type'}: ${orderTypeLabel}`,
      orderType === 'delivery' && deliveryAddress.trim()
        ? `${isRTL ? 'العنوان' : 'Address'}: ${deliveryAddress.trim()}`
        : '',
      customerPhone.trim()
        ? `${isRTL ? 'الموبايل' : 'Phone'}: ${customerPhone.trim()}`
        : '',
      '────────────────────',
      ...itemLines,
      '────────────────────',
      `*${isRTL ? 'الإجمالي' : 'Total'}: ${formatCurrencyPrice(totalPrice, currencyLabel)}*`,
      notes.trim() ? `${isRTL ? 'ملاحظات' : 'Notes'}: ${notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const totalItemsCount = items.reduce((sum, item) => sum + item.quantity, 0);

    trackMenuEvent(tenantId || businessName, {
      eventType: 'whatsapp_order_click',
      businessName,
      branchId: currentBranch?.id ?? undefined,
      tableNumber: orderType === 'dine_in' ? tableNumber.trim() || undefined : undefined,
      orderType,
      orderTotal: totalPrice,
      itemCount: totalItemsCount,
    });

    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('mot7km:whatsapp-order-sent', {
          detail: {
            tableNumber: orderType === 'dine_in' ? tableNumber.trim() : undefined,
            orderType,
          },
        })
      );

      const waUrl = `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(msgLines)}`;
      const opened = window.open(waUrl, '_blank', 'noopener,noreferrer');
      if (!opened) {
        window.location.href = waUrl;
      }
    }

    onClose();
  };

  return (
    <>
      {isVisible && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity duration-300"
          style={{ opacity: isOpen ? 1 : 0, pointerEvents: isOpen ? 'auto' : 'none' }}
          onClick={onClose}
        />
      )}

      {isVisible && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
          className={`fixed bottom-0 left-1/2 -translate-x-1/2 z-50 
            w-full max-w-2xl
            bg-(--color-background) rounded-t-4xl 
            shadow-[0_-20px_60px_rgba(0,0,0,0.2)] flex flex-col
            transition-transform duration-380 ease-[cubic-bezier(0.32,0.72,0,1)]
            ${isOpen ? 'translate-y-0' : 'translate-y-full'}`}
          style={{ maxHeight: '90dvh', paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-(--color-border) flex flex-col items-center shrink-0">
            <div className="w-12 h-1.5 bg-(--color-border-strong) rounded-full mb-3 opacity-50" aria-hidden="true" />
            <div className="w-full flex items-center justify-between">
              <h2
                id="cart-drawer-title"
                className="font-api font-bold text-lg sm:text-xl text-(--color-text-primary) flex items-center gap-2"
              >
                <ShoppingBag size={20} className="text-(--color-primary)" />
                {t('cart.yourOrder')}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label={isRTL ? 'إغلاق السلة' : 'Close cart'}
                className="focus-ring inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-(--color-surface) text-(--color-text-secondary) transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Scrollable Body: Items + WhatsApp Order Options */}
          <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4">
            {groupedItems.map((group) => {
              const { product, selections, unitPrice, quantity, itemIds } = group;
              const totalGroupPrice = unitPrice * quantity;

              return (
                <div
                  key={itemIds.join('-')}
                  className="relative flex gap-3 p-3 rounded-2xl glass-card border border-(--color-border)/50"
                >
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-xl overflow-hidden bg-(--color-card-light)">
                    {product.image && (
                      <Image src={product.image} alt={product.name} fill className="object-cover" sizes="80px" />
                    )}
                  </div>

                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <h4 className="font-bold text-sm sm:text-base text-(--color-text-primary) truncate">
                        {product.name}
                      </h4>

                      {Object.keys(selections).length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {Object.entries(selections).map(([key, val]) => (
                            <span
                              key={key}
                              className="inline-flex items-center gap-1 text-[11px] bg-(--color-surface)/70 px-2 py-0.5 rounded-full border border-(--color-border)/50 text-(--color-text-secondary)"
                            >
                              {key}: {val}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-2 gap-2">
                      <span className="font-api font-bold text-sm sm:text-base text-(--color-primary)">
                        {formatCurrencyPrice(totalGroupPrice, currencyLabel)}
                      </span>

                      <div className="flex items-center bg-(--color-surface-subtle) rounded-full border border-(--color-border) p-0.5">
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(group, -1)}
                          className="focus-ring w-10 h-10 flex items-center justify-center rounded-full hover:bg-(--color-surface) text-(--color-text-secondary) hover:text-(--color-text-primary) cursor-pointer"
                          aria-label={t('cart.decreaseQuantity')}
                        >
                          <Minus size={15} />
                        </button>
                        <span className="font-bold text-sm min-w-7 text-center text-(--color-text-primary) tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(group, 1)}
                          className="focus-ring w-10 h-10 flex items-center justify-center rounded-full hover:bg-(--color-surface) text-(--color-text-secondary) hover:text-(--color-text-primary) cursor-pointer"
                          aria-label={t('cart.increaseQuantity')}
                        >
                          <Plus size={15} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeGroup(group)}
                    aria-label={isRTL ? 'حذف الصنف' : 'Remove item'}
                    className="focus-ring self-start inline-flex h-10 w-10 items-center justify-center text-(--color-danger) hover:text-white hover:bg-(--color-danger) rounded-full transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}

            {groupedItems.length === 0 ? (
              <div className="text-center py-10 text-(--color-text-muted)">
                <ShoppingBag size={44} className="mx-auto opacity-30 mb-2" />
                <p className="text-sm">{t('cart.empty')}</p>
              </div>
            ) : canSendWhatsApp ? (
              /* WhatsApp Order Details Form */
              <div className="rounded-2xl border border-(--color-border) bg-(--color-surface) p-4 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-(--color-text-secondary) mb-2">
                    {isRTL ? 'طريقة الاستلام' : 'Order Type'}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'dine_in' as const, label: isRTL ? 'صالة' : 'Dine-in', icon: Utensils },
                      { id: 'takeaway' as const, label: isRTL ? 'تيك أواي' : 'Takeaway', icon: PackageCheck },
                      { id: 'delivery' as const, label: isRTL ? 'ديليفري' : 'Delivery', icon: Bike },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      const active = orderType === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setOrderType(opt.id);
                            setFormError(null);
                          }}
                          className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                            active
                              ? 'bg-(--color-primary) text-(--color-on-primary) border-(--color-primary) shadow-sm'
                              : 'bg-(--color-surface-subtle) text-(--color-text-secondary) border-(--color-border) hover:border-(--color-primary)/40'
                          }`}
                        >
                          <Icon size={14} />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {orderType === 'dine_in' && (
                  <div>
                    <label htmlFor="cart-table-number" className="block text-xs font-semibold text-(--color-text-secondary) mb-1">
                      {isRTL ? 'رقم الترابيزة' : 'Table Number'}
                    </label>
                    <input
                      id="cart-table-number"
                      name="tableNumber"
                      type="text"
                      value={tableNumber}
                      onChange={(e) => setTableNumberOverride(e.target.value)}
                      placeholder={isRTL ? 'مثال: 7' : 'e.g. 7'}
                      className="focus-ring w-full min-h-11 rounded-xl border border-(--color-border) bg-(--color-surface-subtle) px-3 py-2 text-base sm:text-sm text-(--color-text-primary)"
                    />
                  </div>
                )}

                {orderType === 'takeaway' && currentBranch?.name && (
                  <p className="text-xs text-(--color-text-secondary) bg-(--color-surface-subtle) px-3 py-2 rounded-xl">
                    {isRTL
                      ? `الاستلام من فرع: ${currentBranch.name}`
                      : `Pickup from branch: ${currentBranch.name}`}
                  </p>
                )}

                {orderType === 'delivery' && (
                  <div className="space-y-3">
                    {isBelowMinOrder && (
                      <div className="flex items-start gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300">
                        <AlertCircle size={15} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                        <span>
                          {isRTL
                            ? `الحد الأدنى للديليفري ${formatCurrencyPrice(minOrderAmount, currencyLabel)} — متبقي ${formatCurrencyPrice(remainingForMin, currencyLabel)}`
                            : `Minimum delivery order is ${formatCurrencyPrice(minOrderAmount, currencyLabel)} — add ${formatCurrencyPrice(remainingForMin, currencyLabel)} more`}
                        </span>
                      </div>
                    )}

                    <div>
                      <label htmlFor="cart-delivery-address" className="block text-xs font-semibold text-(--color-text-secondary) mb-1">
                        {isRTL ? 'عنوان التوصيل *' : 'Delivery Address *'}
                      </label>
                      <input
                        id="cart-delivery-address"
                        name="street-address"
                        autoComplete="street-address"
                        type="text"
                        required
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder={
                          isRTL ? 'الشارع، رقم العمارة، الدور، الشقة...' : 'Street, building, floor, apartment...'
                        }
                        className="focus-ring w-full min-h-11 rounded-xl border border-(--color-border) bg-(--color-surface-subtle) px-3 py-2 text-base sm:text-sm text-(--color-text-primary)"
                      />
                    </div>

                    <div>
                      <label htmlFor="cart-customer-phone" className="block text-xs font-semibold text-(--color-text-secondary) mb-1">
                        {isRTL ? 'رقم الموبايل (اختياري)' : 'Contact Phone (optional)'}
                      </label>
                      <input
                        id="cart-customer-phone"
                        name="tel"
                        autoComplete="tel"
                        type="tel"
                        dir="ltr"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="01012345678"
                        className="focus-ring w-full min-h-11 rounded-xl border border-(--color-border) bg-(--color-surface-subtle) px-3 py-2 text-base sm:text-sm text-(--color-text-primary)"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label htmlFor="cart-order-notes" className="block text-xs font-semibold text-(--color-text-secondary) mb-1">
                    {isRTL ? 'ملاحظات إضافية (اختياري)' : 'Order Notes (optional)'}
                  </label>
                  <textarea
                    id="cart-order-notes"
                    name="notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={isRTL ? 'مثال: بدون سكر، صوص جانبي...' : 'e.g. No sugar, extra sauce on side...'}
                    className="focus-ring w-full rounded-xl border border-(--color-border) bg-(--color-surface-subtle) px-3 py-2 text-base sm:text-sm text-(--color-text-primary)"
                  />
                </div>

                {formError && (
                  <p role="alert" className="text-xs font-semibold text-(--color-danger)">{formError}</p>
                )}
              </div>
            ) : null}
          </div>

          {/* Footer */}
          {groupedItems.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-(--color-border) bg-(--color-surface) shrink-0 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.05)] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-(--color-text-secondary) font-medium text-sm">
                  {t('cart.grandTotal')}
                </span>
                <span className="font-api font-bold text-xl sm:text-2xl text-(--color-text-primary)">
                  {formatCurrencyPrice(totalPrice, currencyLabel)}
                </span>
              </div>

              {canSendWhatsApp ? (
                <button
                  type="button"
                  onClick={handleSendWhatsApp}
                  disabled={isBelowMinOrder}
                  className="focus-ring w-full min-h-12 py-3.5 rounded-xl bg-(--color-whatsapp) hover:bg-(--color-whatsapp-hover) text-(--color-on-whatsapp) font-bold text-sm sm:text-base shadow-md hover:shadow-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <WhatsAppIcon size={18} />
                  <span>
                    {isRTL ? 'إرسال الطلب عبر واتساب' : 'Send Order via WhatsApp'}
                  </span>
                </button>
              ) : (
                <div className="w-full py-3 px-4 rounded-xl border border-(--color-border) bg-(--color-surface-subtle) text-(--color-text-primary) text-center text-xs sm:text-sm font-semibold">
                  {t('cart.checkout')}
                </div>
              )}

              <button
                type="button"
                onClick={clearCart}
                className="w-full py-2 rounded-xl bg-(--color-danger)/10 text-(--color-danger) font-bold text-xs hover:bg-(--color-danger)/20 transition-all cursor-pointer"
              >
                {t('cart.clearCart')}
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
