'use client';

import { useState, useCallback, type MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { Check, Crown, Sparkles, Copy, ArrowRight, Clock } from 'lucide-react';
import { useLocale } from 'next-intl';
import { MOT7KM_BRAND, buildWhatsAppUrl, formatEgp } from '@/lib/constants';
import { getStoredReferral } from '@/lib/referral';
import LtrNumber from '@/components/landing/ui/LtrNumber';
import SpotlightCard from '@/components/landing/ui/SpotlightCard';
import ScrollHorizonDivider from '@/components/landing/ui/ScrollHorizonDivider';

interface LandingPricingProps {
  onSelectPlan?: unknown;
}

const PLANS = [
  {
    id: 'free',
    eyebrow: 'FREE',
    nameAr: 'المجانية',
    nameEn: 'Free',
    badgeAr: 'بداية مجانية',
    badgeEn: 'Free Start',
    taglineAr: 'للبداية السريعة وتجربة المنيو الديجيتال',
    taglineEn: 'Fast start to try your digital QR menu',
    monthlyEgp: 0,
    annualEgp: 0,
    featuresAr: [
      'فرع 1 • حتى 20 صنف',
      '3 قوالب جاهزة + 1 بانر',
      '1 استيراد بالـ AI شهرياً',
      'QR عام + واتساب أساسي',
      'بانر متحكم الترويجي',
    ],
    featuresEn: [
      '1 branch • Up to 20 items',
      '3 ready templates + 1 banner',
      '1 AI menu import / month',
      'General QR + basic WhatsApp',
      'Mot7km promotional banner',
    ],
  },
  {
    id: 'starter',
    eyebrow: 'STARTER',
    nameAr: 'الأساسية',
    nameEn: 'Starter',
    badgeAr: '5,900/سنة',
    badgeEn: '5,900/yr',
    taglineAr: 'للكافيهات والمطاعم الصغيرة النامية',
    taglineEn: 'Built for growing cafes and small venues',
    monthlyEgp: 590,
    annualEgp: 5900,
    featuresAr: [
      'فرع 1 • أصناف بلا حدود',
      '0% إعلانات Google',
      '6 قوالب + 3 بانرات + 2 AI/شهر',
      'واتساب كامل (0% عمولة)',
      'QR Studio + تصدير PDF',
    ],
    featuresEn: [
      '1 branch • Unlimited items',
      '0% Google Ads — clean menu',
      '6 templates + 3 banners + 2 AI/mo',
      'Full WhatsApp orders (0% fee)',
      'QR Studio + PDF export',
    ],
  },
  {
    id: 'pro',
    eyebrow: 'PRO BRAND ★',
    nameAr: 'باقة البراند',
    nameEn: 'Pro Brand',
    badgeAr: 'الأكثر اختياراً ★',
    badgeEn: 'Most Popular ★',
    taglineAr: 'فرعين وهوية بصرية كاملة باسم مطعمك',
    taglineEn: '2 branches & full white-label brand studio',
    monthlyEgp: 950,
    annualEgp: 9500,
    diffPerDayEgp: 12,
    featuresAr: [
      'فرعين مشمولين + إزالة شعارنا 100% + دومين خاص',
      'كل الـ 10 قوالب + Branding Studio (ألوان اللوجو)',
      '10 مرات AI/شهر + تعديل الأسعار الجماعي و Undo 24h',
      'عروض رمضان المجدولة + QR Standee PDF للترابيزات',
      'Google Review Boost + واتساب 0% عمولة',
    ],
    featuresEn: [
      '2 branches + 100% white-label + custom domain',
      'All 10 templates + Branding Studio (logo colors)',
      '10 AI imports/mo + Bulk Price Editor & 24h Undo',
      'Scheduled promos + Table QR Standee PDF',
      'Google Review Boost + 0% WhatsApp orders',
    ],
  },
] as const;

export function LandingPricing(_props: LandingPricingProps) {
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const [annual, setAnnual] = useState(false);
  const [copied, setCopied] = useState(false);

  const foundingMsg = isRtl
    ? 'أهلاً متحكم، عايز أحجز مكان في عرض Founding 30 (خصم 30% - 665 ج.م/شهر لباقة Pro Brand + تجهيز مجاني)'
    : 'Hello Mot7km, I want to reserve Founding 30 (30% off - 665 EGP/mo for Pro Brand + free setup)';

  const handlePlanClick = useCallback(
    (msg: string) => (event: MouseEvent<HTMLAnchorElement>) => {
      const refCode = getStoredReferral()?.ref;
      if (refCode) {
        event.currentTarget.href = buildWhatsAppUrl(msg, refCode);
      }
    },
    []
  );

  const handleCopyInstaPay = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(MOT7KM_BRAND.instapayNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  }, []);

  return (
    <section
      id="plans"
      dir={isRtl ? 'rtl' : 'ltr'}
      className="relative py-20 sm:py-24 lg:py-28 bg-transparent overflow-x-clip"
    >
      <div id="pricing" className="absolute -top-20 pointer-events-none" aria-hidden="true" />

      <div className="mx-auto w-full max-w-(--container-max) px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/3.5 border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.10)] backdrop-blur-md mb-4">
            <LtrNumber className="text-[10.5px] font-bold text-(--founding-gold)">04</LtrNumber>
            <span aria-hidden="true" className="w-px h-3 bg-white/14" />
            <Sparkles size={13} className="text-(--founding-gold) shrink-0" aria-hidden="true" />
            <span className="eyebrow-latin text-[11px] font-semibold text-(--text-secondary)">
              {isRtl ? 'الأسعار والباقات' : 'TRANSPARENT PRICING'}
            </span>
          </div>

          <h2
            className={`font-display font-extrabold text-[clamp(1.65rem,3vw,2.55rem)] heading-metallic mb-3.5 ${
              isRtl ? 'leading-[1.28] tracking-normal' : 'leading-[1.14] tracking-[-0.025em]'
            }`}
          >
            {isRtl ? (
              <>
                باقات واضحة بالجنيه المصري —{' '}
                <span className="text-accent-sky">0% عمولة على طلباتك</span>
              </>
            ) : (
              <>
                Clear pricing in EGP —{' '}
                <span className="text-accent-sky">0% commission forever</span>
              </>
            )}
          </h2>

          <p className="text-sm sm:text-base text-(--text-secondary) mb-7">
            {isRtl
              ? 'ابدأ بـ 14 يوم تجربة مجانية لباقة Pro بدون بطاقة ائتمانية — والسنوي = 10 شهور فقط.'
              : 'Start with a 14-day card-free Pro trial — annual plans equal 10 months (2 months free).'}
          </p>

          {/* Monthly / Annual Spring Segmented Toggle */}
          <div className="inline-flex items-center p-1 rounded-full bg-[#060B18]/90 border border-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
            <button
              type="button"
              onClick={() => setAnnual(false)}
              className={`relative px-5 py-2 rounded-full text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                !annual ? 'text-white' : 'text-(--text-muted) hover:text-white'
              }`}
            >
              {!annual && (
                <motion.span
                  layoutId="lp-pricing-toggle"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-white/12 ring-1 ring-inset ring-white/15"
                />
              )}
              <span className="relative z-10">{isRtl ? 'شهري' : 'Monthly'}</span>
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              className={`relative inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                annual ? 'text-white' : 'text-(--text-muted) hover:text-white'
              }`}
            >
              {annual && (
                <motion.span
                  layoutId="lp-pricing-toggle"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-white/12 ring-1 ring-inset ring-white/15"
                />
              )}
              <span className="relative z-10">{isRtl ? 'سنوي' : 'Annual'}</span>
              <span className="relative z-10 px-2 py-0.5 rounded-full bg-(--growth-teal)/18 border border-(--growth-teal)/35 text-[10.5px] font-bold text-(--teal-soft)">
                {isRtl ? 'شهرين هدية' : '2 mo free'}
              </span>
            </button>
          </div>
        </div>

        {/* 3 Aligned Obsidian Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 xl:gap-6 items-stretch mb-8">
          {PLANS.map((plan) => {
            const isFree = plan.id === 'free';
            const isStarter = plan.id === 'starter';
            const isPro = plan.id === 'pro';
            const price = annual ? plan.annualEgp : plan.monthlyEgp;
            const unit = isFree
              ? isRtl ? 'ج.م / للأبد' : 'EGP / forever'
              : annual
              ? isRtl ? 'ج.م / سنة' : 'EGP / yr'
              : isRtl ? 'ج.م / شهر' : 'EGP / mo';

            const planMsg = isPro
              ? foundingMsg
              : isRtl
              ? `أهلاً متحكم، عايز أشترك في الباقة ${plan.nameAr} (${
                  isFree ? 'مجاناً' : annual ? 'سنوي' : 'شهري'
                }) لمنيو مطعمي`
              : `Hello Mot7km, I want to start the ${plan.nameEn} (${
                  isFree ? 'free' : annual ? 'annual' : 'monthly'
                }) plan`;

            return (
              <SpotlightCard
                key={plan.id}
                variant={isPro ? 'gold' : isStarter ? 'sky' : 'default'}
                radiusClass="rounded-[24px]"
                innerRadiusClass="rounded-[22.5px]"
                topGlowGradient={
                  isPro
                    ? 'radial-gradient(ellipse 85% 42% at 50% -4%, rgba(212,175,55,0.16) 0%, transparent 72%)'
                    : isStarter
                    ? 'radial-gradient(ellipse 85% 42% at 50% -4%, rgba(24,138,194,0.18) 0%, transparent 72%)'
                    : undefined
                }
                className="flex hover-elevate transition-transform duration-200"
                innerClassName="p-6 sm:p-7 flex flex-col"
              >
                <div className="flex items-center justify-between gap-2 h-7 mb-2.5">
                  <span
                    dir="ltr"
                    className={`font-latin text-xs font-extrabold tracking-[0.12em] uppercase [unicode-bidi:isolate] ${
                      isPro ? 'text-[#F3D98B]' : isStarter ? 'text-[#38BDF8]' : 'text-(--text-muted)'
                    }`}
                  >
                    {plan.eyebrow}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${
                      isPro
                        ? 'bg-[#F3D98B] text-[#050914]'
                        : isStarter
                        ? 'bg-[#38BDF8]/14 border border-[#38BDF8]/35 text-[#7DD3FC]'
                        : 'bg-white/6 border border-white/12 text-(--text-secondary)'
                    }`}
                  >
                    {isStarter && annual
                      ? isRtl ? 'وفر 1,180 ج.م' : 'Save 1,180 EGP'
                      : isRtl ? plan.badgeAr : plan.badgeEn}
                  </span>
                </div>

                <h3 className="font-display font-extrabold text-[22px] sm:text-2xl text-white mb-4 flex flex-wrap items-baseline gap-1.5">
                  <span>{isRtl ? plan.nameAr : plan.nameEn}</span>
                  {'diffPerDayEgp' in plan && (
                    <span className="text-xs font-bold text-[#F3D98B]">
                      {isRtl ? `(فرق ${plan.diffPerDayEgp} ج.م/يوم)` : `(+${plan.diffPerDayEgp} EGP/day)`}
                    </span>
                  )}
                </h3>

                <div className="mb-5 pb-5 border-b border-white/8">
                  <div className="flex items-baseline gap-2">
                    <LtrNumber
                      variant="display"
                      className={`text-[2.75rem] font-extrabold leading-none ${
                        isPro ? 'text-[#F3D98B]' : isStarter ? 'text-[#38BDF8]' : 'text-white'
                      }`}
                    >
                      {formatEgp(price)}
                    </LtrNumber>
                    <span className="text-xs sm:text-sm text-(--text-muted)">{unit}</span>
                  </div>
                  <p className="mt-2 text-xs text-(--text-secondary)">
                    {isRtl ? plan.taglineAr : plan.taglineEn}
                  </p>
                </div>

                <ul className="space-y-3 text-sm text-(--text-secondary) mb-7 flex-1">
                  {(isRtl ? plan.featuresAr : plan.featuresEn).map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 leading-snug">
                      <Check
                        size={16}
                        aria-hidden="true"
                        className={`shrink-0 mt-0.5 ${
                          isPro ? 'text-[#F3D98B]' : isStarter ? 'text-[#38BDF8]' : 'text-(--text-muted)'
                        }`}
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <a
                  href={buildWhatsAppUrl(planMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handlePlanClick(planMsg)}
                  className={`w-full h-[46px] px-4 rounded-xl font-display font-bold text-xs sm:text-sm inline-flex items-center justify-center whitespace-nowrap ${
                    isPro
                      ? 'btn-vip-gold'
                      : isStarter
                      ? 'btn-primary btn-shimmer'
                      : 'btn-secondary'
                  }`}
                >
                  {isPro
                    ? isRtl ? 'عرض Founding 30 — 665 ج.م/شهر' : 'Founding 30 — 665 EGP/mo'
                    : isStarter
                    ? isRtl ? 'جرّب الأساسية 14 يوم' : 'Try Starter 14 Days'
                    : isRtl ? 'ابدأ مجاناً' : 'Start Free'}
                </a>
              </SpotlightCard>
            );
          })}
        </div>

        {/* Founding 30 VIP Pass Banner */}
        <SpotlightCard
          variant="gold"
          radiusClass="rounded-[26px]"
          innerRadiusClass="rounded-[24.5px]"
          topGlowGradient="radial-gradient(ellipse 68% 58% at 50% 0%, rgba(212,175,55,0.16) 0%, transparent 74%)"
          innerClassName="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
        >
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-(--founding-gold-deep)/14 border border-(--founding-gold)/35 text-[11px] font-bold text-(--founding-gold)">
              <Crown size={13} aria-hidden="true" />
              <span dir="ltr" className="font-latin [unicode-bidi:isolate]">
                FOUNDING 30 • VIP OFFER
              </span>
            </div>
            <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white">
              {isRtl
                ? 'خصم 30% ثابت لأول 30 مطعم وكافيه'
                : 'Locked 30% off for the first 30 venues'}
            </h3>
            <p className="text-sm text-(--text-secondary) leading-relaxed">
              {isRtl ? (
                <>
                  احصل على <strong className="text-white">Pro Brand</strong> بسعر{' '}
                  <LtrNumber variant="display" className="font-extrabold text-(--founding-gold)">665</LtrNumber>{' '}
                  ج.م/شهر بدلاً من <span className="line-through text-(--text-subtle)">950</span> مع تجهيز مجاني للمنيو بالكامل وتفعيل سريع عبر{' '}
                  <button
                    type="button"
                    onClick={handleCopyInstaPay}
                    className="inline-flex items-center gap-1 text-(--founding-gold) hover:underline font-semibold cursor-pointer"
                  >
                    <span>InstaPay</span>
                    <LtrNumber>{MOT7KM_BRAND.instapayNumber}</LtrNumber>
                    {copied ? <Check size={12} /> : <Copy size={12} />}
                  </button>
                </>
              ) : (
                <>
                  Get full <strong className="text-white">Pro Brand</strong> at{' '}
                  <LtrNumber variant="display" className="font-extrabold text-(--founding-gold)">665</LtrNumber>{' '}
                  EGP/mo instead of <span className="line-through text-(--text-subtle)">950</span> with free menu onboarding via InstaPay ({MOT7KM_BRAND.instapayNumber}).
                </>
              )}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <div className="inline-flex items-center gap-1.5 text-xs text-(--text-muted)">
              <Clock size={13.5} className="text-(--teal-soft)" />
              <span>{isRtl ? 'تفعيل خلال 15–30 دقيقة' : '15–30 min activation'}</span>
            </div>
            <a
              href={buildWhatsAppUrl(foundingMsg)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handlePlanClick(foundingMsg)}
              className="w-full sm:w-auto min-h-[48px] px-7 rounded-xl btn-vip-gold font-display font-bold text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span>{isRtl ? 'احجز مكانك في Founding 30' : 'Claim Founding 30'}</span>
              <ArrowRight size={15} className="rtl:rotate-180" />
            </a>
          </div>
        </SpotlightCard>
      </div>

      <ScrollHorizonDivider variant="gold" />
    </section>
  );
}
