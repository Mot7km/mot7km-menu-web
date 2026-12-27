'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Minus,
  Plus,
  ShoppingBag,
  Store,
} from 'lucide-react';
import { WhatsAppIcon } from '@/components/icons';

interface LandingHeroProps {
  onExploreClick: () => void;
  onPlansClick: () => void;
  onStartFreeClick?: () => void;
}

interface HeroDemoItem {
  id: string;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  price: number;
}

const DEMO_ITEMS: HeroDemoItem[] = [
  {
    id: 'burger',
    nameAr: 'سماش برجر كلاسيك',
    nameEn: 'Classic Smash Burger',
    descAr: 'شريحتان لحم أنجوس، شيدر، صوص خاص',
    descEn: 'Double angus beef, aged cheddar & house sauce',
    price: 165,
  },
  {
    id: 'latte',
    nameAr: 'سالتد كراميل لاتيه',
    nameEn: 'Salted Caramel Latte',
    descAr: 'إسبريسو مزدوج وحليب مبخر وكراميل',
    descEn: 'Double espresso, steamed milk & sea-salt caramel',
    price: 85,
  },
];

export function LandingHero({
  onExploreClick,
  onStartFreeClick,
}: LandingHeroProps) {
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const [quantities, setQuantities] = useState<Record<string, number>>({
    burger: 2,
    latte: 1,
  });
  const [waPreviewOpen, setWaPreviewOpen] = useState(true);

  const totalCount = Object.values(quantities).reduce((a, b) => a + b, 0);
  const totalAmount = DEMO_ITEMS.reduce(
    (sum, item) => sum + (quantities[item.id] || 0) * item.price,
    0
  );

  const updateQty = (id: string, delta: number) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(0, Math.min(9, (prev[id] || 0) + delta)),
    }));
  };

  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-(--lp-bg) pt-28 pb-16 sm:pt-32 sm:pb-24"
    >
      {/* Centered physical backdrop halo (works identically in RTL & LTR) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-80 w-180 max-w-full rounded-full bg-(--lp-accent-soft) opacity-70 blur-[110px]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Apple Editorial Headline Block */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-(--lp-accent-border) bg-(--lp-accent-soft) px-3.5 py-1.5 text-xs font-bold text-(--lp-accent)">
            <span>{isRtl ? '0% عمولة على الطلبات' : '0% order commission'}</span>
            <span aria-hidden="true">·</span>
            <span>{isRtl ? '10 قوالب لكل مجال' : '10 domain templates'}</span>
            <span aria-hidden="true">·</span>
            <span>{isRtl ? 'تفعيل خلال 5 دقائق' : 'Live in 5 minutes'}</span>
          </div>

          <h1 className="mt-6 text-balance text-3xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.12] tracking-tight text-(--lp-ink)">
            {isRtl ? (
              <>
                منيو واحد. طلبات أسرع.
                <br />
                <span className="text-(--lp-accent)">مبيعات أكثر اليوم.</span>
              </>
            ) : (
              <>
                One smart menu. Faster orders.
                <br />
                <span className="text-(--lp-accent)">More sales today.</span>
              </>
            )}
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base sm:text-lg leading-relaxed text-(--lp-ink-secondary)">
            {isRtl ? (
              <>
                منيو <bdi>QR</bdi> يفتح في متصفح الضيف خلال أقل من ثانية بدون تحميل تطبيق. استقبل طلبات الصالة والديليفري مباشرة على واتساب، فعّل عروض <bdi>Happy Hour</bdi> تلقائياً، وضاعف تقييماتك على <bdi>Google Maps</bdi>.
              </>
            ) : (
              'An instant browser QR menu with zero app downloads. Receive structured dine-in and delivery orders directly on WhatsApp, schedule Happy Hour offers, and grow your Google Maps reviews.'
            )}
          </p>

          {/* Primary & Secondary Apple Pill CTAs */}
          <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => (onStartFreeClick ? onStartFreeClick() : onExploreClick())}
              className="focus-ring inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-(--lp-primary) hover:bg-(--lp-primary-hover) px-7 text-sm sm:text-base font-bold text-(--lp-on-primary) shadow-sm transition-transform duration-150 active:scale-[0.96] cursor-pointer"
            >
              <span>{isRtl ? 'أنشئ المنيو الخاص بك مجاناً' : 'Create Your Free Menu'}</span>
              <ArrowIcon size={17} strokeWidth={2.25} />
            </button>

            <button
              type="button"
              onClick={onExploreClick}
              className="focus-ring inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-(--lp-border-strong) bg-(--lp-surface) hover:bg-(--lp-bg-alt) px-6 text-sm sm:text-base font-semibold text-(--lp-ink) transition-colors duration-150 active:scale-[0.96] cursor-pointer"
            >
              <Store size={17} strokeWidth={1.9} className="text-(--lp-accent)" />
              <span>{isRtl ? 'تصفح قوائم حية' : 'Browse Live Menus'}</span>
            </button>
          </div>

          {/* Commercial Proof Line */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm font-semibold text-(--lp-ink-secondary)">
            <span className="inline-flex items-center gap-1.5">
              <Check size={15} strokeWidth={2.5} className="text-(--lp-success)" />
              <span>{isRtl ? 'بدون بطاقة ائتمان للبدء' : 'No credit card required'}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check size={15} strokeWidth={2.5} className="text-(--lp-success)" />
              <span>{isRtl ? 'تعديل الأسعار وإخفاء الأصناف لحظياً' : 'Instant price & stock updates'}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check size={15} strokeWidth={2.5} className="text-(--lp-success)" />
              <span>{isRtl ? 'يعمل على أي هاتف بدون تطبيق' : 'Works on any phone browser'}</span>
            </span>
          </div>
        </div>

        {/* Flagship Live Interactive Product Stage: Guest Menu -> Instant WhatsApp Order */}
        <div className="mx-auto mt-12 sm:mt-14 max-w-4xl">
          <div className="rounded-[28px] border border-(--lp-border) bg-(--lp-bg-alt) p-3 sm:p-4 shadow-(--lp-shadow-stage)">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-stretch">
              {/* Pane 1: Interactive Guest Menu (Concentric radius: 28 - 12 = 16px -> rounded-2xl) */}
              <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-(--lp-border) bg-(--lp-surface) p-4 sm:p-5">
                <div>
                  <div className="flex items-center justify-between gap-3 border-b border-(--lp-border) pb-3.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-(--lp-accent-soft) text-sm font-extrabold text-(--lp-accent)">
                        {isRtl ? 'ن' : 'N'}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-(--lp-ink)">
                          {isRtl ? 'كافيه ومطعم النخبة' : 'Al-Nokhba Cafe & Kitchen'}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-(--lp-ink-secondary)">
                          <span className="h-2 w-2 rounded-full bg-(--lp-success)" aria-hidden="true" />
                          <span>{isRtl ? 'مفتوح الآن · ترابيزة 7' : 'Open now · Table 7'}</span>
                        </p>
                      </div>
                    </div>
                    <span className="rounded-lg border border-(--lp-border) bg-(--lp-bg-alt) px-2.5 py-1 text-xs font-bold text-(--lp-ink-secondary)">
                      {isRtl ? 'تجربة حية' : 'Live Demo'}
                    </span>
                  </div>

                  {/* Interactive Items with real +/- controls */}
                  <div className="mt-3.5 space-y-2.5">
                    {DEMO_ITEMS.map((item) => {
                      const qty = quantities[item.id] || 0;
                      const itemName = isRtl ? item.nameAr : item.nameEn;
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-(--lp-border) bg-(--lp-bg-alt) p-3"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-(--lp-ink)">
                              {itemName}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-(--lp-ink-secondary)">
                              {isRtl ? item.descAr : item.descEn}
                            </p>
                            <p className="mt-1 text-xs font-extrabold text-(--lp-accent) tabular-nums">
                              {item.price} {isRtl ? 'ج.م' : 'EGP'}
                            </p>
                          </div>

                          {qty > 0 ? (
                            <div className="inline-flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => updateQty(item.id, -1)}
                                aria-label={
                                  isRtl ? `تقليل كمية ${itemName}` : `Decrease ${itemName} quantity`
                                }
                                className="focus-ring inline-flex h-10 w-10 items-center justify-center rounded-xl border border-(--lp-border-strong) bg-(--lp-surface) text-(--lp-ink) hover:bg-(--lp-bg-alt) active:scale-[0.96] transition-transform cursor-pointer"
                              >
                                <Minus size={15} strokeWidth={2.25} />
                              </button>
                              <span className="w-6 text-center text-sm font-extrabold text-(--lp-ink) tabular-nums">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQty(item.id, 1)}
                                aria-label={
                                  isRtl ? `زيادة كمية ${itemName}` : `Increase ${itemName} quantity`
                                }
                                className="focus-ring inline-flex h-10 w-10 items-center justify-center rounded-xl bg-(--lp-primary) hover:bg-(--lp-primary-hover) text-(--lp-on-primary) active:scale-[0.96] transition-transform cursor-pointer"
                              >
                                <Plus size={15} strokeWidth={2.25} />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, 1)}
                              className="focus-ring inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-(--lp-accent-border) bg-(--lp-accent-soft) px-3.5 text-xs font-bold text-(--lp-accent) hover:bg-(--lp-primary) hover:text-(--lp-on-primary) transition-colors cursor-pointer"
                            >
                              <Plus size={14} strokeWidth={2.25} />
                              <span>{isRtl ? 'أضف' : 'Add'}</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Real Clickable WhatsApp Cart Action */}
                <button
                  type="button"
                  onClick={() => setWaPreviewOpen(true)}
                  disabled={totalCount === 0}
                  className="focus-ring mt-4 flex min-h-12 w-full items-center justify-between gap-3 rounded-xl bg-(--lp-success) hover:bg-(--lp-success-hover) px-4 text-sm font-bold text-(--lp-on-success) transition-transform duration-150 active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 tabular-nums">
                    <ShoppingBag size={16} strokeWidth={2} />
                    <span>
                      {isRtl
                        ? `السلة (${totalCount}) · ${totalAmount.toLocaleString()} ج.م`
                        : `Cart (${totalCount}) · ${totalAmount.toLocaleString()} EGP`}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-black/15 px-2.5 py-1 text-xs font-bold">
                    <WhatsAppIcon size={14} />
                    <span>{isRtl ? 'عرض رسالة واتساب' : 'Preview WhatsApp'}</span>
                  </span>
                </button>
              </div>

              {/* Pane 2: Live Formatted WhatsApp Cashier Ticket */}
              <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-(--lp-border) bg-(--lp-surface) p-4 sm:p-5">
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-(--lp-border)">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-(--lp-success-ink) rounded-full bg-(--lp-success-soft) border border-(--lp-success-border) px-2.5 py-1">
                      <WhatsAppIcon size={13} />
                      <span>{isRtl ? 'تصل لواتساب الكاشير هكذا' : 'Arrives on Cashier WhatsApp'}</span>
                    </span>
                    <span className="text-xs font-bold text-(--lp-ink-muted) tabular-nums">
                      0% Fee
                    </span>
                  </div>

                  {waPreviewOpen && totalCount > 0 ? (
                    <div className="mt-3.5 rounded-xl border border-(--lp-success-border) bg-(--lp-success-soft) p-3.5 text-xs sm:text-sm space-y-2 text-(--lp-ink)">
                      <p className="font-bold text-(--lp-success-ink)">
                        {isRtl ? 'طلب صالة جديد — ترابيزة 7' : 'New Dine-In Order — Table 7'}
                      </p>
                      <ul className="space-y-1 text-xs text-(--lp-ink-secondary) tabular-nums">
                        {DEMO_ITEMS.filter((item) => (quantities[item.id] || 0) > 0).map((item) => {
                          const q = quantities[item.id];
                          return (
                            <li key={item.id} className="flex items-center justify-between gap-2">
                              <span className="truncate">
                                {q}× {isRtl ? item.nameAr : item.nameEn}
                              </span>
                              <span className="font-bold text-(--lp-ink) shrink-0">
                                {(q * item.price).toLocaleString()} {isRtl ? 'ج.م' : 'EGP'}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                      <div className="flex items-center justify-between border-t border-(--lp-success-border) pt-2 text-xs font-extrabold text-(--lp-ink) tabular-nums">
                        <span>{isRtl ? 'الإجمالي (عمولة متحكم: 0 ج.م)' : 'Total (Mot7km fee: 0 EGP)'}</span>
                        <span className="text-(--lp-success-ink)">
                          {totalAmount.toLocaleString()} {isRtl ? 'ج.م' : 'EGP'}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 rounded-xl border border-dashed border-(--lp-border-strong) p-5 text-center text-xs text-(--lp-ink-secondary)">
                      {isRtl
                        ? 'أضف صنفاً من القائمة لتشاهد رسالة الطلب المرتبة على واتساب.'
                        : 'Add an item from the menu to preview the live WhatsApp order message.'}
                    </div>
                  )}
                </div>

                {/* Instant Value Comparison Footnote */}
                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-(--lp-border) pt-3.5 text-center">
                  <div>
                    <p className="text-base font-extrabold text-(--lp-ink) tabular-nums">0%</p>
                    <p className="text-xs text-(--lp-ink-secondary)">{isRtl ? 'عمولة' : 'Fee'}</p>
                  </div>
                  <div>
                    <p className="text-base font-extrabold text-(--lp-ink) tabular-nums">
                      {isRtl ? '< 0.3ث' : '< 0.3s'}
                    </p>
                    <p className="text-xs text-(--lp-ink-secondary)">{isRtl ? 'الفتح' : 'Load'}</p>
                  </div>
                  <div>
                    <p className="text-base font-extrabold text-(--lp-ink) tabular-nums">
                      {isRtl ? '5 د' : '5m'}
                    </p>
                    <p className="text-xs text-(--lp-ink-secondary)">{isRtl ? 'التفعيل' : 'Setup'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
