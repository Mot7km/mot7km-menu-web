'use client';

import { useRef, useCallback, type MouseEvent, type PointerEvent } from 'react';
import Image from 'next/image';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion';
import { useLocale } from 'next-intl';
import {
  ArrowRight,
  QrCode,
  ShieldCheck,
  Sparkles,
  MessageCircle,
} from 'lucide-react';
import { MOT7KM_BRAND, buildWhatsAppUrl } from '@/lib/constants';
import { getStoredReferral } from '@/lib/referral';
import LtrNumber from '@/components/landing/ui/LtrNumber';
import ScrollHorizonDivider from '@/components/landing/ui/ScrollHorizonDivider';

interface LandingHeroProps {
  onExploreClick: () => void;
  onPlansClick?: () => void;
  onStartFreeClick?: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const TRIAL_MESSAGE_AR =
  'أهلاً متحكم، عايز أجرب باقة Pro Brand 14 يوم مجاناً لمنيو مطعمي';
const TRIAL_MESSAGE_EN =
  'Hello Mot7km, I want to start the 14-day free Pro Brand trial for my restaurant menu';

const TRUST_ITEMS = [
  { icon: ShieldCheck, ar: 'بدون بطاقة ائتمانية', en: 'No credit card' },
  { icon: MessageCircle, ar: '0% عمولة طلبات', en: '0% order fees' },
  { icon: Sparkles, ar: 'تجهيز مجاني بالـ AI', en: 'Free AI setup' },
] as const;

export function LandingHero({ onExploreClick, onPlansClick }: LandingHeroProps) {
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const prefersReducedMotion = useReducedMotion();

  const stageRef = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, { stiffness: 120, damping: 24, mass: 0.5 });
  const smoothY = useSpring(rawY, { stiffness: 120, damping: 24, mass: 0.5 });

  const dashX = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const dashY = useTransform(smoothY, [-0.5, 0.5], [-6, 6]);
  const dashRotateY = useTransform(smoothX, [-0.5, 0.5], [-3, 3]);
  const dashRotateX = useTransform(smoothY, [-0.5, 0.5], [2.5, -2.5]);
  const leftPhoneX = useTransform(smoothX, [-0.5, 0.5], [10, -10]);
  const leftPhoneY = useTransform(smoothY, [-0.5, 0.5], [-9, 9]);
  const rightPhoneX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const rightPhoneY = useTransform(smoothY, [-0.5, 0.5], [-12, 12]);

  const trialMessage = isRtl ? TRIAL_MESSAGE_AR : TRIAL_MESSAGE_EN;
  const trialHref = buildWhatsAppUrl(trialMessage);

  const handleTrialClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      const refCode = getStoredReferral()?.ref;
      if (refCode) {
        event.currentTarget.href = buildWhatsAppUrl(trialMessage, refCode);
      }
    },
    [trialMessage]
  );

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (prefersReducedMotion || event.pointerType === 'touch') return;
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      rawX.set((event.clientX - rect.left) / rect.width - 0.5);
      rawY.set((event.clientY - rect.top) / rect.height - 0.5);
    },
    [prefersReducedMotion, rawX, rawY]
  );

  const handlePointerLeave = useCallback(() => {
    rawX.set(0);
    rawY.set(0);
  }, [rawX, rawY]);

  return (
    <section
      id="hero"
      dir={isRtl ? 'rtl' : 'ltr'}
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative bg-transparent overflow-x-clip pt-[92px] pb-14 lg:pt-[108px] lg:pb-16 lg:min-h-[100dvh] flex flex-col justify-center"
    >
      <div className="mx-auto w-full max-w-(--container-max) px-4 sm:px-6 lg:px-8 my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 xl:gap-12 items-center">
          {/* START COLUMN (5 cols on desktop, centered on mobile/tablet) */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-start text-center lg:text-start">
            {/* Founding 30 Champagne Gold Pill */}
            <button
              type="button"
              onClick={() => {
                if (onPlansClick) onPlansClick();
                else document.getElementById('plans')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="group relative overflow-hidden inline-flex items-center gap-2 rounded-full bg-white/3.5 hover:bg-white/6.5 border border-white/10 hover:border-(--founding-gold)/40 px-3.5 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.10)] transition-all duration-200 mb-5 cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full bg-(--founding-gold) shadow-[0_0_8px_rgba(243,217,139,0.75)] shrink-0"
              />
              <span className="text-xs font-medium text-(--text-secondary)">
                {isRtl ? (
                  <>
                    <span
                      dir="ltr"
                      className="font-latin font-bold text-(--founding-gold) inline-block [unicode-bidi:isolate]"
                    >
                      Founding 30
                    </span>
                    <span className="mx-1.5 opacity-35" aria-hidden="true">•</span>
                    خصم <LtrNumber variant="display" className="font-bold text-white">30%</LtrNumber> لأول{' '}
                    <LtrNumber variant="display" className="font-bold text-white">30</LtrNumber> مطعم
                  </>
                ) : (
                  <>
                    <span className="font-bold text-(--founding-gold)">Founding 30</span>
                    <span className="mx-1.5 opacity-35" aria-hidden="true">•</span>
                    Locked <span className="font-bold text-white">30% off</span> for first 30 venues
                  </>
                )}
              </span>
              <ArrowRight
                size={12}
                aria-hidden="true"
                className="text-(--text-muted) group-hover:text-(--founding-gold) rtl:rotate-180 transition-transform shrink-0"
              />
            </button>

            {/* Bug-proof Solid Arctic Metallic H1 (instant paint, zero opacity delay) */}
            <h1
              className={`font-display font-extrabold text-[clamp(1.85rem,4vw,3.1rem)] heading-metallic mb-4 lg:mb-5 ${
                isRtl ? 'leading-[1.24] tracking-normal' : 'leading-[1.1] tracking-[-0.028em]'
              }`}
            >
              {isRtl ? (
                <>
                  حوّل منيو مطعمك الورقي
                  <br />
                  لمنيو{' '}
                  <span dir="ltr" className="inline-block [unicode-bidi:isolate]">
                    QR
                  </span>{' '}
                  ذكي <span className="text-accent-sky whitespace-nowrap">في 3 دقايق</span>
                </>
              ) : (
                <>
                  Turn your paper menu
                  <br />
                  into a branded QR menu{' '}
                  <span className="text-accent-sky whitespace-nowrap">in 3 minutes</span>
                </>
              )}
            </h1>

            <p className="text-sm sm:text-base text-(--text-secondary) leading-[1.7] max-w-[50ch] mb-6 lg:mb-7">
              {isRtl ? (
                <>
                  استيراد فوري بالذكاء الاصطناعي بألوان اللوجو، تعديل أسعار جماعي بضغطة مع تراجع خلال{' '}
                  <LtrNumber variant="display" className="text-white font-semibold">24</LtrNumber> ساعة،
                  وطلبات واتساب مباشرة بـ{' '}
                  <LtrNumber variant="display" className="text-white font-semibold">0%</LtrNumber> عمولة — بدون تطبيق للعميل.
                </>
              ) : (
                'Instant AI menu import matched to your logo, one-click bulk price updates with 24h undo, and direct 0% commission WhatsApp orders — zero app needed.'
              )}
            </p>

            {/* Primary WhatsApp CTA + Scroll to Live Partner Menus */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 w-full sm:w-auto mb-6">
              <a
                href={trialHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleTrialClick}
                className="w-full sm:w-auto min-h-[48px] px-6 sm:px-7 rounded-xl btn-primary btn-shimmer font-display font-bold text-sm sm:text-[15px] inline-flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--mot7km-glow)"
              >
                <span>{isRtl ? 'جرّب 14 يوم مجاناً' : 'Start 14-Day Free Trial'}</span>
                <ArrowRight size={15} aria-hidden="true" className="rtl:rotate-180 shrink-0" />
              </a>

              <button
                type="button"
                onClick={onExploreClick}
                className="w-full sm:w-auto min-h-[48px] px-5 sm:px-6 rounded-xl btn-secondary font-display font-semibold text-sm sm:text-[15px] inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--mot7km-glow)"
              >
                <QrCode size={15} className="text-(--mot7km-glow) shrink-0" aria-hidden="true" />
                <span>{isRtl ? 'تصفّح المنيوهات الحيّة' : 'Browse Live Menus'}</span>
              </button>
            </div>

            {/* Quiet Trust Strip */}
            <div className="w-full pt-4 border-t border-white/7 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs text-(--text-muted)">
              {TRUST_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <span key={item.en} className="inline-flex items-center gap-1.5">
                    <Icon size={13.5} className="text-(--teal-soft) shrink-0" aria-hidden="true" />
                    <span>{isRtl ? item.ar : item.en}</span>
                  </span>
                );
              })}
            </div>
          </div>

          {/* END COLUMN (7 cols): Hardware Showcase Stage */}
          <div className="lg:col-span-7 relative">
            {/* Mobile (< 640px): Dedicated Phone-Pair Image */}
            <div className="relative sm:hidden w-full max-w-[340px] mx-auto">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 z-0"
                style={{
                  background:
                    'radial-gradient(ellipse 72% 60% at 50% 48%, rgba(24,138,194,0.28) 0%, rgba(16,107,163,0.10) 48%, transparent 76%)',
                }}
              />
              <Image
                src="/hero-mobile-pair.webp"
                alt={
                  isRtl
                    ? 'منيو QR للعميل وتطبيق مالك المطعم من متحكم'
                    : `${MOT7KM_BRAND.nameEn} customer QR menu and owner app preview`
                }
                width={1080}
                height={960}
                loading="eager"
                fetchPriority="high"
                sizes="340px"
                className="relative z-10 w-full h-auto drop-shadow-[0_24px_50px_rgba(2,6,23,0.9)]"
              />
            </div>

            {/* Tablet & Desktop (>= 640px): 3-Layer Depth Stage */}
            <div
              className="hidden sm:block relative w-full max-w-[66rem] mx-auto pt-2 pb-12 xl:pb-16"
              style={{ perspective: '1400px' }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-8 z-0"
                style={{
                  background:
                    'radial-gradient(ellipse 68% 58% at 52% 44%, rgba(24,138,194,0.28) 0%, rgba(16,107,163,0.11) 44%, transparent 74%), radial-gradient(ellipse 42% 42% at 22% 72%, rgba(20,184,166,0.14) 0%, transparent 70%)',
                }}
              />

              <motion.div
                style={
                  prefersReducedMotion
                    ? undefined
                    : { x: dashX, y: dashY, rotateX: dashRotateX, rotateY: dashRotateY }
                }
                className="relative z-10 w-[82%] lg:w-[78%] mx-auto"
              >
                <Image
                  src="/hero-admin-dashboard.webp"
                  alt={
                    isRtl
                      ? 'لوحة تحكم متحكم لإدارة منيو مطعمك والأسعار والتقارير'
                      : 'Mot7km cloud admin dashboard for menu and price control'
                  }
                  width={1280}
                  height={800}
                  loading="eager"
                  fetchPriority="high"
                  sizes="(max-width: 1023px) 78vw, (max-width: 1439px) 48vw, 960px"
                  className="w-full h-auto drop-shadow-[0_32px_70px_rgba(2,6,23,0.92)]"
                />
              </motion.div>

              <motion.div
                style={prefersReducedMotion ? undefined : { x: leftPhoneX, y: leftPhoneY }}
                className="absolute bottom-0 start-0 w-[23%] max-w-[14.5rem] z-20"
              >
                <Image
                  src="/templates/tpl-cafe.webp"
                  alt={isRtl ? 'منيو QR التفاعلي للعميل على الموبايل' : 'Customer live mobile QR menu'}
                  width={600}
                  height={1200}
                  loading="eager"
                  sizes="(max-width: 1439px) 14vw, 280px"
                  className="w-full h-auto drop-shadow-[0_28px_55px_rgba(2,6,23,0.96)]"
                />
              </motion.div>

              <motion.div
                style={prefersReducedMotion ? undefined : { x: rightPhoneX, y: rightPhoneY }}
                className="absolute bottom-0 end-0 w-[21.5%] max-w-[13.5rem] z-20"
              >
                <Image
                  src="/templates/app-dashboard.webp"
                  alt={isRtl ? 'تطبيق مالك المطعم لمتابعة المنيو' : 'Mot7km owner mobile app'}
                  width={600}
                  height={1200}
                  loading="eager"
                  sizes="(max-width: 1439px) 13vw, 260px"
                  className="w-full h-auto drop-shadow-[0_28px_55px_rgba(2,6,23,0.96)]"
                />
              </motion.div>

              {/* Grounded Horizon Floor Beam */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[88%] z-0 flex flex-col items-center"
              >
                <div className="w-[82%] h-10 -mb-5 rounded-full blur-xl bg-[#188AC2]/18" />
                <motion.div
                  initial={prefersReducedMotion ? false : { scaleX: 0, opacity: 0 }}
                  animate={{ scaleX: 1, opacity: 1 }}
                  transition={{ duration: 0.9, delay: 0.25, ease: EASE_OUT_EXPO }}
                  className="h-px w-full bg-linear-to-r from-transparent via-[#38BDF8]/65 to-transparent shadow-[0_0_18px_rgba(56,189,248,0.55)] origin-center"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <ScrollHorizonDivider />
    </section>
  );
}
