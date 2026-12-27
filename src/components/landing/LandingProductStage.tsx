'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Check,
  Clock,
  ExternalLink,
  Lock,
  QrCode,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { WhatsAppIcon } from '@/components/icons';

interface StageStep {
  number: string;
  shortTitleAr: string;
  shortTitleEn: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  metricAr: string;
  metricEn: string;
}

const STAGE_STEPS: StageStep[] = [
  {
    number: '01',
    shortTitleAr: 'مسح QR',
    shortTitleEn: 'QR Scan',
    titleAr: 'يمسح الضيف الـ QR ويفتح المنيو في أقل من ثانية',
    titleEn: 'Guests scan the QR and browse in under a second',
    descAr:
      'لا تحميل تطبيق ولا تسجيل دخول ولا ملفات PDF بطيئة. يتعرف المنيو تلقائياً على رقم الترابيزة والفرع ويفتح بلغة الضيف (عربي أو إنجليزي).',
    descEn:
      'No app install, no login, and no heavy PDFs. The menu auto-detects table number and branch in the guest’s language with Light and Dark modes.',
    metricAr: 'فتح فوري < 0.3 ثانية',
    metricEn: 'Opens in < 0.3s',
  },
  {
    number: '02',
    shortTitleAr: 'طلب واتساب',
    shortTitleEn: 'WhatsApp Cart',
    titleAr: 'سلة طلب مباشرة تصل لواتساب مطعمك بعمولة 0%',
    titleEn: 'Direct WhatsApp cart with 0% commission',
    descAr:
      'يختار الضيف الأصناف والإضافات والأحجام وتصل رسالة منظمة جاهزة للكاشير برقم الترابيزة أو عنوان الديليفري مع التحقق من الحد الأدنى.',
    descEn:
      'Guests pick items, sizes, and add-ons and send a clean order straight to your WhatsApp with auto table detection or delivery minimum checks.',
    metricAr: '0% عمولة على كل طلب',
    metricEn: '0% commission per order',
  },
  {
    number: '03',
    shortTitleAr: 'Happy Hour',
    shortTitleEn: 'Happy Hour',
    titleAr: 'عروض مجدولة تظهر وتختفي تلقائياً لرفع الفاتورة',
    titleEn: 'Scheduled Happy Hour promos that boost ticket size',
    descAr:
      'اضبط عروض الفطار أو الساعات السعيدة لكل فرع مرة واحدة — تظهر تلقائياً في مواعيدها وتختفي بعدها بدون أي تدخل يدوي أو مساحات فارغة.',
    descEn:
      'Schedule breakfast or Happy Hour sliders per branch once — offers go live right on time and expire automatically with one-tap jump links.',
    metricAr: 'أتمتة كاملة حسب الفرع',
    metricEn: 'Branch-aware automation',
  },
  {
    number: '04',
    shortTitleAr: 'تقييمات Google',
    shortTitleEn: 'Google Reviews',
    titleAr: 'مضاعفة تقييمات Google Maps وحماية سمعتك',
    titleEn: 'Multiply Google Maps reviews & catch issues early',
    descAr:
      'نظام متوافق مع سياسة جوجل: التقييم الإيجابي (4–5 نجوم) يبرز زر النشر على Google Maps فوراً، والتقييم الأقل يفتح شكوى سريعة لصاحب المطعم مع إبقاء رابط Google متاحاً.',
    descEn:
      'Google-policy compliant: 4–5 star guests get a direct Google Maps button, while 1–3 star guests see a private owner form while keeping Google accessible.',
    metricAr: 'نمو مستمر في تقييمات الخرائط',
    metricEn: 'Steady Google Maps growth',
  },
];

export function LandingProductStage() {
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const prefersReducedMotion = useReducedMotion();

  const [activeStep, setActiveStep] = useState(0);
  const [happyHourLive, setHappyHourLive] = useState(true);
  const [selectedStars, setSelectedStars] = useState(5);

  const stepRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Apple-style sticky scrollytelling observer on desktop
  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    if (!mq.matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-step-index'));
            if (!Number.isNaN(idx)) {
              setActiveStep(idx);
            }
          }
        });
      },
      {
        rootMargin: '-42% 0px -42% 0px',
        threshold: 0,
      }
    );

    stepRefs.current.forEach((node) => {
      if (node) observer.observe(node);
    });

    return () => observer.disconnect();
  }, []);

  const currentStep = STAGE_STEPS[activeStep];
  const isPositiveRating = selectedStars >= 4;

  const renderDeviceScreen = () => {
    if (activeStep === 0) {
      return (
        <div className="flex h-full flex-col justify-between gap-4 py-2">
          <div className="rounded-2xl border border-(--lp-accent-border) bg-(--lp-accent-soft) p-5 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-(--lp-surface) text-(--lp-accent) shadow-sm">
              <QrCode size={28} strokeWidth={1.9} />
            </div>
            <p className="mt-3 text-base font-extrabold text-(--lp-ink)">
              {isRtl ? 'تم مسح ترابيزة 7 بنجاح' : 'Table 7 QR Scanned'}
            </p>
            <p className="mt-1 text-xs text-(--lp-ink-secondary)">
              {isRtl
                ? 'فُتح المنيو مباشرة في المتصفح بدون تحميل أي تطبيق'
                : 'Opened instantly in the mobile browser with zero app install'}
            </p>
          </div>

          <div className="space-y-2.5">
            {[
              {
                label: isRtl ? 'زمن فتح المنيو' : 'Menu launch time',
                value: isRtl ? '0.28 ثانية' : '0.28 sec',
              },
              {
                label: isRtl ? 'رقم الترابيزة والفرع' : 'Table & branch detection',
                value: isRtl ? 'ترابيزة 7 · تلقائي' : 'Table 7 · Auto',
              },
              {
                label: isRtl ? 'اللغة والمظهر' : 'Language & theme',
                value: isRtl ? 'عربي RTL + ليلي/نهاري' : 'EN/AR + Dark/Light',
              },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-2 rounded-xl border border-(--lp-border) bg-(--lp-bg-alt) px-3.5 py-2.5 text-xs"
              >
                <span className="text-(--lp-ink-secondary)">{row.label}</span>
                <span className="font-bold text-(--lp-ink) tabular-nums">{row.value}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activeStep === 1) {
      return (
        <div className="flex h-full flex-col justify-between gap-3.5 py-1">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold text-(--lp-accent)">
              <span>{isRtl ? 'طلب الصالة · ترابيزة 7' : 'Dine-In Cart · Table 7'}</span>
              <span className="tabular-nums">0% Fee</span>
            </div>

            <div className="rounded-xl border border-(--lp-border) bg-(--lp-bg-alt) p-3 text-xs space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-(--lp-ink)">
                  {isRtl ? '2× سماش برجر + جبنة شيدر' : '2× Smash Burger + Cheddar'}
                </span>
                <span className="font-bold text-(--lp-ink) tabular-nums shrink-0">
                  {isRtl ? '350 ج.م' : '350 EGP'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-(--lp-border) pt-2">
                <span className="font-bold text-(--lp-ink)">
                  {isRtl ? '1× أيس سبانيش لاتيه' : '1× Iced Spanish Latte'}
                </span>
                <span className="font-bold text-(--lp-ink) tabular-nums shrink-0">
                  {isRtl ? '95 ج.م' : '95 EGP'}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-(--lp-success-border) bg-(--lp-success-soft) p-3 text-xs">
              <p className="font-bold text-(--lp-success-ink)">
                {isRtl ? 'وفر 100% من عمولات التطبيقات' : 'Keep 100% of your order margin'}
              </p>
              <p className="mt-1 text-(--lp-ink-secondary)">
                {isRtl
                  ? 'الطلب يُرسل مباشرة من واتساب العميل إلى رقم مطعمك بدون أي وسيط.'
                  : 'Order flows directly from the guest’s WhatsApp to your cashier.'}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-(--lp-success) px-3.5 py-3 text-xs font-bold text-(--lp-on-success) tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <ShoppingBag size={14} />
              <span>{isRtl ? 'الإجمالي: 445 ج.م' : 'Total: 445 EGP'}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <WhatsAppIcon size={13} />
              <span>{isRtl ? 'إرسال واتساب' : 'Send WhatsApp'}</span>
            </span>
          </div>
        </div>
      );
    }

    if (activeStep === 2) {
      return (
        <div className="flex h-full flex-col justify-between gap-3.5 py-1">
          <div className="space-y-3">
            {/* Interactive Merchant Schedule Toggle inside the Phone Stage */}
            <div className="flex items-center justify-between gap-2 rounded-xl border border-(--lp-border) bg-(--lp-bg-alt) px-3 py-2">
              <span className="text-xs font-bold text-(--lp-ink)">
                {isRtl ? 'جرّب تشغيل عرض الفطار:' : 'Try toggling Breakfast Offer:'}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={happyHourLive}
                onClick={() => setHappyHourLive((v) => !v)}
                className={`focus-ring inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition-colors cursor-pointer ${
                  happyHourLive
                    ? 'bg-(--lp-primary) text-(--lp-on-primary)'
                    : 'border border-(--lp-border-strong) bg-(--lp-surface) text-(--lp-ink-secondary)'
                }`}
              >
                <span>{happyHourLive ? (isRtl ? 'مفعّل الآن' : 'Active') : isRtl ? 'متوقف' : 'Off'}</span>
              </button>
            </div>

            {happyHourLive ? (
              <div className="rounded-2xl bg-(--lp-primary) p-4 text-(--lp-on-primary) space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/20 px-2.5 py-0.5">
                    <Clock size={12} />
                    <span>{isRtl ? 'Happy Hour · خصم 25%' : 'Happy Hour · 25% OFF'}</span>
                  </span>
                  <span className="tabular-nums opacity-90">08:00 – 12:00</span>
                </div>
                <p className="text-sm font-extrabold">
                  {isRtl ? 'كومبو القهوة المختصة + كرواسون' : 'Specialty Coffee + Croissant Combo'}
                </p>
                <p className="text-xs opacity-90">
                  {isRtl
                    ? 'ينقلك للصنف بضغطة واحدة لرفع قيمة الطلب في ساعات الصباح.'
                    : 'One-tap jump to the featured combo during morning hours.'}
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-(--lp-border-strong) bg-(--lp-bg-alt) p-4 text-center text-xs text-(--lp-ink-secondary)">
                {isRtl
                  ? 'انتهى موعد العرض — يختفي السلايدر تلقائياً بدون ترك أي مساحة فارغة.'
                  : 'Schedule ended — the banner hides automatically with zero empty space.'}
              </div>
            )}

            <div className="flex items-center justify-between rounded-xl border border-(--lp-border) bg-(--lp-bg-alt) px-3.5 py-2.5 text-xs">
              <span className="font-semibold text-(--lp-ink)">
                {isRtl ? 'سعر الكومبو الآن' : 'Current combo price'}
              </span>
              <div className="flex items-center gap-2 tabular-nums">
                {happyHourLive && (
                  <span className="text-(--lp-ink-muted) line-through">120</span>
                )}
                <span className="font-extrabold text-(--lp-accent)">
                  {happyHourLive ? '90' : '120'} {isRtl ? 'ج.م' : 'EGP'}
                </span>
              </div>
            </div>
          </div>

          <p className="text-center text-xs font-semibold text-(--lp-success-ink)">
            {isRtl ? '↑ جدولة مستقلة لكل فرع حسب أوقات الذروة' : '↑ Independent schedules per branch'}
          </p>
        </div>
      );
    }

    // Step 3: Interactive 5-Star Review Boost Simulator
    return (
      <div className="flex h-full flex-col justify-between gap-3.5 py-1">
        <div className="rounded-2xl border border-(--lp-border) bg-(--lp-bg-alt) p-4 text-center">
          <p className="text-sm font-bold text-(--lp-ink)">
            {isRtl ? 'كيف كانت تجربتك معنا اليوم؟' : 'How was your dining experience?'}
          </p>
          <p className="mt-1 text-xs text-(--lp-ink-secondary)">
            {isRtl
              ? 'اضغط على أي نجمة لتجربة التوجيه الذكي:'
              : 'Tap any star to test smart routing:'}
          </p>
          <div
            role="radiogroup"
            aria-label={isRtl ? 'تجربة التقييم بالنجوم' : 'Test star rating'}
            className="mt-3 flex items-center justify-center gap-1"
          >
            {[1, 2, 3, 4, 5].map((star) => {
              const filled = star <= selectedStars;
              return (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={selectedStars === star}
                  aria-label={isRtl ? `${star} من 5 نجوم` : `${star} out of 5 stars`}
                  onClick={() => setSelectedStars(star)}
                  className="focus-ring inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-(--lp-surface) transition-transform active:scale-95 cursor-pointer"
                >
                  <Star
                    size={22}
                    className={
                      filled
                        ? 'fill-(--lp-star) text-(--lp-star)'
                        : 'text-(--lp-border-strong)'
                    }
                  />
                </button>
              );
            })}
          </div>
        </div>

        {isPositiveRating ? (
          <div className="rounded-2xl border border-(--lp-success-border) bg-(--lp-success-soft) p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-(--lp-success-ink)">
              <Check size={15} strokeWidth={2.5} />
              <span>
                {isRtl
                  ? `تقييم ${selectedStars} نجوم ➔ تحويل لـ Google Maps`
                  : `${selectedStars}-Star Rating ➔ Google Maps`}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-(--lp-ink-secondary)">
              {isRtl
                ? 'يظهر للضيف زر بارز لترك تقييمه مباشرة على صفحتك في خرائط جوجل بضغطة واحدة.'
                : 'Highlights a direct one-tap button so happy guests publish right on Google Maps.'}
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-(--lp-success) px-3 py-1.5 text-xs font-bold text-(--lp-on-success)">
              <span>{isRtl ? 'قيّمنا على Google Maps' : 'Review on Google Maps'}</span>
              <ExternalLink size={12} />
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-(--lp-warning-border) bg-(--lp-warning-soft) p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-(--lp-warning-ink)">
              <Lock size={14} strokeWidth={2.25} />
              <span>
                {isRtl
                  ? `تقييم ${selectedStars} نجوم ➔ تنبيه فوري لصاحب المطعم`
                  : `${selectedStars}-Star Rating ➔ Private Owner Alert`}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-(--lp-ink-secondary)">
              {isRtl
                ? 'يفتح نموذج ملاحظات سريع يصل لإدارة المطعم لحل المشكلة فوراً — مع بقاء رابط Google متاحاً وفق السياسة.'
                : 'Opens a private feedback form straight to management so you fix issues fast, while keeping Google accessible.'}
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <section
      id="how-it-works"
      className="border-t border-(--lp-border) bg-(--lp-bg-alt) py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Intro */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold text-(--lp-accent)">
            {isRtl ? 'كيف يعمل مُتحكِّم في مطعمك؟' : 'How Mot7km works at every table'}
          </p>
          <h2 className="mt-2.5 text-balance text-2xl sm:text-4xl font-extrabold tracking-tight leading-[1.18] text-(--lp-ink)">
            {isRtl
              ? 'من مسح الطاولة إلى زيادة المبيعات في 4 خطوات واضحة'
              : 'From table scan to repeat sales in 4 clear steps'}
          </h2>
          <p className="mt-3 text-pretty text-sm sm:text-base leading-relaxed text-(--lp-ink-secondary)">
            {isRtl
              ? 'مرّر لأسفل أو اضغط على أي خطوة لمشاهدة الشاشة تتفاعل أمامك خطوة بخطوة.'
              : 'Scroll or select any step to watch the guest experience transform live.'}
          </p>
        </div>

        {/* Mobile / Tablet Compact Segmented Step Bar (< 1024px) */}
        <div
          role="tablist"
          aria-label={isRtl ? 'خطوات عمل المنيو' : 'Product walkthrough steps'}
          className="mt-8 flex items-center gap-2 overflow-x-auto pb-1 lg:hidden scrollbar-hide"
        >
          {STAGE_STEPS.map((step, idx) => {
            const active = idx === activeStep;
            return (
              <button
                key={step.number}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveStep(idx)}
                className={`focus-ring inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-(--lp-ink-btn) text-(--lp-on-ink-btn)'
                    : 'border border-(--lp-border) bg-(--lp-surface) text-(--lp-ink-secondary)'
                }`}
              >
                <span className="tabular-nums opacity-75">{step.number}</span>
                <span>{isRtl ? step.shortTitleAr : step.shortTitleEn}</span>
              </button>
            );
          })}
        </div>

        {/* Desktop Scrollytelling Grid / Mobile Stage + Active Copy */}
        <div className="mt-8 lg:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Desktop Narrative Steps Column */}
          <div className="hidden lg:flex lg:col-span-6 flex-col gap-5">
            {STAGE_STEPS.map((step, idx) => {
              const active = idx === activeStep;
              return (
                <button
                  key={step.number}
                  ref={(node) => {
                    stepRefs.current[idx] = node;
                  }}
                  data-step-index={idx}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveStep(idx)}
                  className={`focus-ring group w-full rounded-3xl border p-6 text-start transition-all duration-200 cursor-pointer ${
                    active
                      ? 'border-(--lp-accent-border) bg-(--lp-surface) shadow-(--lp-shadow-card) opacity-100'
                      : 'border-transparent bg-transparent opacity-60 hover:opacity-90 hover:bg-(--lp-surface)/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-xs font-extrabold text-(--lp-accent) tabular-nums">
                      <span>{step.number}</span>
                      <span aria-hidden="true">·</span>
                      <span>{isRtl ? step.metricAr : step.metricEn}</span>
                    </span>
                    <span
                      className={`h-2 w-2 rounded-full transition-colors ${
                        active ? 'bg-(--lp-primary)' : 'bg-(--lp-border-strong)'
                      }`}
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="mt-3 text-xl font-extrabold leading-snug text-(--lp-ink)">
                    {isRtl ? step.titleAr : step.titleEn}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-(--lp-ink-secondary)">
                    {isRtl ? step.descAr : step.descEn}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Sticky Flagship Device Stage */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="mx-auto max-w-sm">
              {/* Precision Apple-style Device Shell (Concentric: 36px outer, 12px bezel -> 24px inner) */}
              <div className="rounded-[36px] bg-(--lp-device-frame) p-3 shadow-(--lp-shadow-stage)">
                <div className="min-h-104 flex flex-col rounded-[24px] bg-(--lp-surface) p-4 sm:p-5">
                  {/* Subtle Top Device Pill */}
                  <div
                    className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-(--lp-device-notch)"
                    aria-hidden="true"
                  />

                  {/* Device Store Bar */}
                  <div className="mb-3.5 flex items-center justify-between border-b border-(--lp-border) pb-3">
                    <span className="text-xs font-extrabold text-(--lp-ink)">
                      {isRtl ? 'كافيه ومطعم النخبة' : 'Al-Nokhba Cafe'}
                    </span>
                    <span className="rounded-full bg-(--lp-accent-soft) px-2.5 py-0.5 text-xs font-bold text-(--lp-accent) tabular-nums">
                      {currentStep.number} / 04
                    </span>
                  </div>

                  {/* Animated Stage Screen */}
                  <div className="flex-1">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeStep}
                        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                        animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full"
                      >
                        {renderDeviceScreen()}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Active Step Copy on Mobile/Tablet */}
              <div className="mt-5 rounded-2xl border border-(--lp-border) bg-(--lp-surface) p-4 lg:hidden">
                <p className="text-xs font-bold text-(--lp-accent) tabular-nums">
                  {currentStep.number} · {isRtl ? currentStep.metricAr : currentStep.metricEn}
                </p>
                <h3 className="mt-1.5 text-lg font-extrabold text-(--lp-ink)">
                  {isRtl ? currentStep.titleAr : currentStep.titleEn}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-(--lp-ink-secondary)">
                  {isRtl ? currentStep.descAr : currentStep.descEn}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
