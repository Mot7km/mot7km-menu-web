'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { Check, Palette, QrCode, SlidersHorizontal, TrendingUp } from 'lucide-react';

export function LandingFeatures() {
  const locale = useLocale();
  const isRtl = locale === 'ar';

  // Live tactile "Mot7km" merchant control state
  const [availability, setAvailability] = useState<Record<string, boolean>>({
    burger: true,
    tiramisu: false,
  });

  const toggleItem = (id: string) => {
    setAvailability((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="features"
      className="border-t border-(--lp-border) bg-(--lp-bg) py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Start-aligned Editorial Header (breaks centered-header monotony) */}
        <div className="max-w-2xl text-start">
          <p className="text-sm font-bold text-(--lp-accent)">
            {isRtl ? 'تحكم كامل من مكان واحد' : 'Full operational control'}
          </p>
          <h2 className="mt-2.5 text-balance text-2xl sm:text-4xl font-extrabold tracking-tight leading-[1.18] text-(--lp-ink)">
            {isRtl
              ? 'أدوات عملية تزيد أرباح مطعمك وتوفّر وقتك من اليوم الأول'
              : 'Practical tools built to grow your margin from day one'}
          </h2>
          <p className="mt-3 text-pretty text-sm sm:text-base leading-relaxed text-(--lp-ink-secondary)">
            {isRtl
              ? 'وداعاً لملفات الـ PDF البطيئة وتكاليف إعادة الطباعة وعمولات التطبيقات. كل تفصيلة في متحكم مصممة لنتيجة تجارية فورية.'
              : 'Leave slow PDFs, reprinting costs, and heavy commissions behind. Every tool directly saves time and grows revenue.'}
          </p>
        </div>

        {/* Asymmetric Apple Bento Grid (7/5 then 5/7) */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          {/* Bento 1 (7 cols): Instant Merchant Control (Interactive Live Toggle) */}
          <article className="lg:col-span-7 flex flex-col justify-between rounded-3xl border border-(--lp-border) bg-(--lp-bg-alt) p-6 sm:p-8">
            <div>
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-(--lp-accent-soft) text-(--lp-accent)">
                <SlidersHorizontal size={20} strokeWidth={1.9} />
              </div>
              <h3 className="mt-4 text-xl sm:text-2xl font-extrabold text-(--lp-ink)">
                {isRtl
                  ? 'عدّل الأسعار وأخفِ الأصناف النافدة في ثانية'
                  : 'Update prices & hide sold-out items in a second'}
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-(--lp-ink-secondary)">
                {isRtl
                  ? 'نفد صنف من المطبخ أو تغيّر سعر الخامات؟ بضغطة واحدة من هاتفك يتحدّث المنيو على جميع الطاولات فوراً بدون إعادة طباعة.'
                  : 'Sold out in the kitchen or updated a price? Flip one switch from your phone and every table updates immediately.'}
              </p>
            </div>

            {/* Interactive Merchant Stock Control Console */}
            <div className="mt-6 rounded-2xl border border-(--lp-border) bg-(--lp-surface) p-4 space-y-2.5 shadow-(--lp-shadow-card)">
              <div className="flex items-center justify-between text-xs font-bold text-(--lp-ink-secondary) pb-1">
                <span>{isRtl ? 'جرّب التحكم المباشر في المنيو:' : 'Try live menu availability:'}</span>
                <span className="text-(--lp-accent)">{isRtl ? 'تحديث فوري' : 'Instant sync'}</span>
              </div>

              {[
                {
                  id: 'burger',
                  name: isRtl ? 'سماش برجر كلاسيك' : 'Classic Smash Burger',
                  price: isRtl ? '165 ج.م' : '165 EGP',
                },
                {
                  id: 'tiramisu',
                  name: isRtl ? 'تيراميسو إسبريسو' : 'Espresso Tiramisu',
                  price: isRtl ? '95 ج.م' : '95 EGP',
                },
              ].map((item) => {
                const isAvailable = availability[item.id];
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-(--lp-border) bg-(--lp-bg-alt) px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p
                        className={`truncate text-sm font-bold text-(--lp-ink) ${
                          !isAvailable ? 'line-through opacity-60' : ''
                        }`}
                      >
                        {item.name}
                      </p>
                      <p className="text-xs font-semibold text-(--lp-ink-secondary) tabular-nums">
                        {item.price}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isAvailable}
                      onClick={() => toggleItem(item.id)}
                      className={`focus-ring inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition-colors cursor-pointer ${
                        isAvailable
                          ? 'border border-(--lp-success-border) bg-(--lp-success-soft) text-(--lp-success-ink)'
                          : 'border border-(--lp-danger-border) bg-(--lp-danger-soft) text-(--lp-danger-ink)'
                      }`}
                    >
                      <span>
                        {isAvailable
                          ? isRtl
                            ? 'متاح للطلب'
                            : 'Available'
                          : isRtl
                            ? 'مخفي (نفد)'
                            : 'Sold Out'}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </article>

          {/* Bento 2 (5 cols): Direct Commercial Margin Math */}
          <article className="lg:col-span-5 flex flex-col justify-between rounded-3xl border border-(--lp-border) bg-(--lp-bg-alt) p-6 sm:p-8">
            <div>
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-(--lp-success-soft) text-(--lp-success-ink)">
                <TrendingUp size={20} strokeWidth={1.9} />
              </div>
              <h3 className="mt-4 text-xl sm:text-2xl font-extrabold text-(--lp-ink)">
                {isRtl ? 'احتفظ بـ 100% من أرباح طلباتك' : 'Keep 100% of every order margin'}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-(--lp-ink-secondary)">
                {isRtl
                  ? 'الطلب يذهب مباشرة من العميل لواتساب مطعمك — بدون أي نسبة مقتطعة على الفاتورة.'
                  : 'Orders go straight from your guest to your WhatsApp with zero per-order fees.'}
              </p>
            </div>

            <div className="mt-6 space-y-2.5">
              <div className="rounded-2xl border border-(--lp-danger-border) bg-(--lp-danger-soft) p-4 flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-(--lp-danger-ink)">
                    {isRtl ? 'تطبيقات العمولات (20%)' : 'Commission apps (20%)'}
                  </p>
                  <p className="mt-0.5 text-xs text-(--lp-ink-secondary)">
                    {isRtl ? 'على طلب بقيمة 350 ج.م' : 'On a 350 EGP order'}
                  </p>
                </div>
                <span className="text-base font-extrabold text-(--lp-danger-ink) tabular-nums shrink-0">
                  {isRtl ? '−70 ج.م' : '−70 EGP'}
                </span>
              </div>

              <div className="rounded-2xl border border-(--lp-success-border) bg-(--lp-success-soft) p-4 flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-(--lp-success-ink)">
                    {isRtl ? 'منيو واتساب «مُتحكِّم»' : 'Mot7km WhatsApp Menu'}
                  </p>
                  <p className="mt-0.5 text-xs text-(--lp-ink-secondary)">
                    {isRtl ? 'اشتراك ثابت بدون أي نسب' : 'Flat subscription, zero cuts'}
                  </p>
                </div>
                <span className="text-base font-extrabold text-(--lp-success-ink) tabular-nums shrink-0">
                  {isRtl ? '0 ج.م عمولة' : '0 EGP fee'}
                </span>
              </div>
            </div>
          </article>

          {/* Bento 3 (5 cols): 100% White-Label Brand & Bilingual */}
          <article className="lg:col-span-5 flex flex-col justify-between rounded-3xl border border-(--lp-border) bg-(--lp-bg-alt) p-6 sm:p-8">
            <div>
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-(--lp-accent-soft) text-(--lp-accent)">
                <Palette size={20} strokeWidth={1.9} />
              </div>
              <h3 className="mt-4 text-xl sm:text-2xl font-extrabold text-(--lp-ink)">
                {isRtl ? 'هوية مطعمك 100% باللغتين' : '100% White-Label & bilingual'}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-(--lp-ink-secondary)">
                {isRtl ? (
                  <>
                    ألوانك الخاصة للوضع النهاري والليلي، شعارك، وخطوطك بدون أي أثر لـ <bdi>Mot7km</bdi> في باقة <bdi>Pro Brand</bdi> — مع دعم أصيل للعربية <bdi>RTL</bdi> والإنجليزية <bdi>LTR</bdi>.
                  </>
                ) : (
                  'Custom light and dark color palettes, your logo, and native Arabic RTL + English LTR with zero Mot7km branding on Pro Brand.'
                )}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {[
                isRtl ? 'عربي RTL + إنجليزي LTR' : 'Arabic RTL + English LTR',
                isRtl ? 'وضع ليلي ونهاري' : 'Light & Dark Mode',
                '100% White-Label',
              ].map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 rounded-full border border-(--lp-border) bg-(--lp-surface) px-3 py-1.5 text-xs font-bold text-(--lp-ink)"
                >
                  <Check size={13} strokeWidth={2.5} className="text-(--lp-success)" />
                  <span>{tag}</span>
                </span>
              ))}
            </div>
          </article>

          {/* Bento 4 (7 cols): Launch in 5 Minutes — 3-Step Strip */}
          <article className="lg:col-span-7 flex flex-col justify-between rounded-3xl border border-(--lp-border) bg-(--lp-bg-alt) p-6 sm:p-8">
            <div>
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-(--lp-accent-soft) text-(--lp-accent)">
                <QrCode size={20} strokeWidth={1.9} />
              </div>
              <h3 className="mt-4 text-xl sm:text-2xl font-extrabold text-(--lp-ink)">
                {isRtl
                  ? 'منيو مطعمك يعمل اليوم في 3 خطوات سريعة'
                  : 'Go live today in 3 quick steps'}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-(--lp-ink-secondary)">
                {isRtl
                  ? 'لا تحتاج مبرمجاً أو مصمماً أو أجهزة كاشير إضافية — ابدأ خلال دقائق من هاتفك.'
                  : 'No developer, designer, or extra hardware needed — launch from your phone in minutes.'}
              </p>
            </div>

            <ol className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  step: '01',
                  title: isRtl ? 'سجّل مطعمك مجاناً' : 'Create free account',
                  desc: isRtl ? 'اختر اسم ورابط المنيو الخاص بك بدون بطاقة ائتمان.' : 'Pick your store name and menu link.',
                },
                {
                  step: '02',
                  title: isRtl ? 'ارفع الأصناف والأسعار' : 'Add dishes & prices',
                  desc: isRtl ? 'أضف الصور، رقم واتساب، وألوان علامتك.' : 'Upload photos, WhatsApp number & colors.',
                },
                {
                  step: '03',
                  title: isRtl ? 'اطبع الـ QR واستقبل الطلبات' : 'Print QR & sell today',
                  desc: isRtl ? 'ضع الكود على الطاولات واستقبل الطلبات فوراً.' : 'Place QR codes on tables and start selling.',
                },
              ].map((s) => (
                <li
                  key={s.step}
                  className="rounded-2xl border border-(--lp-border) bg-(--lp-surface) p-4"
                >
                  <span className="text-xs font-extrabold text-(--lp-accent) tabular-nums">
                    {s.step}
                  </span>
                  <p className="mt-1.5 text-sm font-bold text-(--lp-ink)">{s.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-(--lp-ink-secondary)">
                    {s.desc}
                  </p>
                </li>
              ))}
            </ol>
          </article>
        </div>
      </div>
    </section>
  );
}
