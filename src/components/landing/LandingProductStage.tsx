'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  QrCode,
  MessageCircle,
  Star,
  Check,
  ShieldCheck,
  ExternalLink,
  Layers,
} from 'lucide-react';
import LtrNumber from '@/components/landing/ui/LtrNumber';
import SpotlightCard from '@/components/landing/ui/SpotlightCard';
import ScrollHorizonDivider from '@/components/landing/ui/ScrollHorizonDivider';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const STEPS = [
  {
    num: '01',
    icon: QrCode,
    titleAr: 'يمسح الضيف الـ QR ويفتح المنيو فوراً',
    titleEn: 'Guests scan QR and browse instantly',
    descAr:
      'لا تحميل تطبيق ولا ملفات PDF تقيلة. منيو مطعمك يفتح بألوان اللوجو خلال أقل من ثانية عربي وإنجليزي.',
    descEn:
      'No app install and no slow PDFs. Your branded bilingual menu opens in under a second on any phone.',
    badgeAr: 'بدون تطبيق',
    badgeEn: 'Zero App',
  },
  {
    num: '02',
    icon: MessageCircle,
    titleAr: 'طلبات واتساب مرتّبة بـ 0% عمولة',
    titleEn: 'Structured WhatsApp orders at 0% fee',
    descAr:
      'العميل يختار الأصناف والإضافات والأحجام، والطلب يوصلك جاهز ومنظم مباشرةً على واتساب مطعمك بدون وسيط.',
    descEn:
      'Guests pick sizes and modifiers, and the organized order arrives straight on your WhatsApp with zero commission.',
    badgeAr: '0% عمولة',
    badgeEn: '0% Fees',
  },
  {
    num: '03',
    icon: Star,
    titleAr: 'مضاعفة تقييمات Google Maps بشفافية',
    titleEn: 'Policy-safe Google Review Boost',
    descAr:
      'رابط تقييم Google Maps مفتوح لكل عميل بدون أي حجب، ومعاه قناة ملاحظات سريعة داخلية لإدارة مطعمك.',
    descEn:
      'Your direct Google Maps review link stays open for all ratings with zero gating, alongside quick internal feedback.',
    badgeAr: 'متوافق 100%',
    badgeEn: 'Policy Safe',
  },
] as const;

export function LandingProductStage() {
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const prefersReducedMotion = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const current = STEPS[activeIdx] ?? STEPS[0];
  const ActiveIcon = current.icon;

  return (
    <section
      id="how-it-works"
      dir={isRtl ? 'rtl' : 'ltr'}
      className="relative py-20 sm:py-24 lg:py-28 bg-transparent overflow-x-clip"
    >
      <div className="mx-auto w-full max-w-(--container-max) px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/3.5 border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.10)] backdrop-blur-md mb-4">
            <LtrNumber className="text-[10.5px] font-bold text-(--sky-soft)">01</LtrNumber>
            <span aria-hidden="true" className="w-px h-3 bg-white/14" />
            <Layers size={13} className="text-(--mot7km-glow) shrink-0" aria-hidden="true" />
            <span className="eyebrow-latin text-[11px] font-semibold text-(--text-secondary)">
              {isRtl ? 'كيف يعمل متحكم' : 'HOW IT WORKS'}
            </span>
          </div>

          <h2
            className={`font-display font-extrabold text-[clamp(1.65rem,3vw,2.55rem)] heading-metallic mb-3.5 ${
              isRtl ? 'leading-[1.28] tracking-normal' : 'leading-[1.14] tracking-[-0.025em]'
            }`}
          >
            {isRtl ? (
              <>
                من مسح الكود للطلب والتقييم{' '}
                <span className="heading-metallic-muted">في 3 خطوات سلسة</span>
              </>
            ) : (
              <>
                From scan to order and review{' '}
                <span className="heading-metallic-muted">in 3 seamless steps</span>
              </>
            )}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Step Selector (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const active = idx === activeIdx;
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className="text-start relative rounded-[20px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--mot7km-glow)"
                >
                  <SpotlightCard
                    variant={active ? 'sky' : 'default'}
                    radiusClass="rounded-[20px]"
                    innerRadiusClass="rounded-[18.5px]"
                    innerClassName="p-5 relative"
                  >
                    {active && (
                      <motion.span
                        layoutId="lp-stage-active-bar"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="pointer-events-none absolute inset-y-3 start-0 w-[2.5px] rounded-full bg-linear-to-b from-[#38BDF8] to-[#14B8A6] z-20"
                      />
                    )}
                    <div className="flex items-center gap-2.5 mb-2">
                      <span
                        className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-(--brand-ocean)/28 border-(--mot7km-glow)/45 text-(--sky-soft)'
                            : 'bg-white/3 border-white/10 text-(--text-muted)'
                        }`}
                      >
                        <Icon size={15} aria-hidden="true" />
                      </span>
                      <LtrNumber
                        className={`text-[11px] font-bold ${
                          active ? 'text-(--sky-soft)' : 'text-(--text-muted)'
                        }`}
                      >
                        {step.num}
                      </LtrNumber>
                      <span className="ms-auto px-2.5 py-0.5 rounded-full bg-white/4 border border-white/9 text-[10.5px] font-semibold text-(--text-secondary)">
                        {isRtl ? step.badgeAr : step.badgeEn}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-base text-white mb-1">
                      {isRtl ? step.titleAr : step.titleEn}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-(--text-secondary) leading-relaxed">
                      {isRtl ? step.descAr : step.descEn}
                    </p>
                  </SpotlightCard>
                </button>
              );
            })}
          </div>

          {/* Live Frosted Studio Console Preview (7 cols) */}
          <div className="lg:col-span-7">
            <SpotlightCard
              variant="sky"
              radiusClass="rounded-[26px]"
              innerRadiusClass="rounded-[24.5px]"
              topGlowGradient="radial-gradient(ellipse 68% 45% at 50% -8%, rgba(56,189,248,0.18) 0%, transparent 78%)"
              className="h-full"
              innerClassName="p-5 sm:p-7 flex flex-col justify-between min-h-[340px]"
            >
              <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-white/8">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-(--brand-ocean)/25 border border-(--mot7km-glow)/40 text-(--sky-soft) flex items-center justify-center shrink-0">
                    <ActiveIcon size={17} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-display font-bold text-sm sm:text-base text-white truncate">
                      {isRtl ? current.titleAr : current.titleEn}
                    </div>
                    <div className="text-[11px] text-(--text-muted)">
                      <LtrNumber>menu.mot7km.store</LtrNumber>
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-(--growth-teal)/12 border border-(--growth-teal)/30 text-[10.5px] font-bold text-(--teal-soft) shrink-0">
                  <Check size={12} aria-hidden="true" />
                  {isRtl ? current.badgeAr : current.badgeEn}
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={current.num}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                  className="flex-1 flex flex-col justify-center"
                >
                  {activeIdx === 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[
                        { ar: 'آيس سبانيش لاتيه', en: 'Iced Spanish Latte', p: '115' },
                        { ar: 'سماش برجر أنجوس', en: 'Angus Smash Burger', p: '220' },
                        { ar: 'كروسان فستق طازج', en: 'Pistachio Croissant', p: '125' },
                        { ar: 'سان سباستيان شوكولاتة', en: 'San Sebastian Cake', p: '145' },
                      ].map((item) => (
                        <div
                          key={item.en}
                          className="p-3.5 rounded-2xl bg-[#040813]/78 border border-white/8 flex items-center justify-between gap-2"
                        >
                          <span className="text-sm font-semibold text-white truncate">
                            {isRtl ? item.ar : item.en}
                          </span>
                          <LtrNumber variant="display" className="text-sm font-extrabold text-(--sky-soft) shrink-0">
                            {item.p} {isRtl ? 'ج.م' : 'EGP'}
                          </LtrNumber>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeIdx === 1 && (
                    <div className="rounded-2xl bg-[#071314]/88 border border-(--whatsapp-green)/30 p-5 space-y-3 text-sm">
                      <div className="flex items-center justify-between pb-3 border-b border-white/8">
                        <span className="inline-flex items-center gap-2 font-bold text-(--color-whatsapp)">
                          <MessageCircle size={15} />
                          {isRtl ? 'رسالة واتساب منظّمة' : 'Structured WhatsApp Order'}
                        </span>
                        <LtrNumber className="text-xs font-bold text-(--color-whatsapp)">0% FEE</LtrNumber>
                      </div>
                      <div className="flex justify-between text-(--text-secondary)">
                        <span>2× {isRtl ? 'آيس سبانيش لاتيه (كبير)' : 'Iced Spanish Latte (L)'}</span>
                        <LtrNumber variant="display" className="text-white font-semibold">230</LtrNumber>
                      </div>
                      <div className="flex justify-between text-(--text-secondary)">
                        <span>1× {isRtl ? 'سماش برجر أنجوس (دبل)' : 'Angus Smash Burger (2x)'}</span>
                        <LtrNumber variant="display" className="text-white font-semibold">220</LtrNumber>
                      </div>
                      <div className="pt-3 border-t border-white/8 flex justify-between font-bold text-white">
                        <span>{isRtl ? 'صافي دخل مطعمك:' : 'Net Restaurant Revenue:'}</span>
                        <LtrNumber variant="display" className="text-(--color-whatsapp)">
                          450 {isRtl ? 'ج.م' : 'EGP'}
                        </LtrNumber>
                      </div>
                    </div>
                  )}

                  {activeIdx === 2 && (
                    <div className="rounded-2xl bg-[#040813]/78 border border-white/9 p-5 space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              size={20}
                              className="text-(--founding-gold) fill-(--founding-gold)"
                            />
                          ))}
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-(--teal-soft)">
                          <ShieldCheck size={14} />
                          {isRtl ? 'متوافق 100% مع Google' : '100% Policy Safe'}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3.5 rounded-xl bg-white/6 border border-white/14 flex items-center justify-between">
                          <div>
                            <div className="text-xs font-bold text-white">
                              {isRtl ? 'قيّمنا على Google Maps' : 'Review on Google Maps'}
                            </div>
                            <div className="text-[11px] text-(--text-muted)">
                              {isRtl ? 'متاح دائماً لكل التقييمات' : 'Open for all ratings'}
                            </div>
                          </div>
                          <ExternalLink size={15} className="text-(--sky-soft) shrink-0" />
                        </div>
                        <div className="p-3.5 rounded-xl bg-white/3 border border-white/9 flex items-center justify-between">
                          <div>
                            <div className="text-xs font-bold text-white">
                              {isRtl ? 'ملاحظة مباشرة للإدارة' : 'Direct manager feedback'}
                            </div>
                            <div className="text-[11px] text-(--text-muted)">
                              {isRtl ? 'قناة اختيارية سريعة' : 'Optional private note'}
                            </div>
                          </div>
                          <MessageCircle size={15} className="text-(--teal-soft) shrink-0" />
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="mt-6 pt-3.5 border-t border-white/7 flex items-center justify-between text-xs text-(--text-muted)">
                <span>{isRtl ? 'انتقل بين الخطوات للمعاينة المباشرة' : 'Select any step to preview'}</span>
                <LtrNumber className="font-bold text-(--sky-soft)">{current.num} / 03</LtrNumber>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </div>

      <ScrollHorizonDivider />
    </section>
  );
}
