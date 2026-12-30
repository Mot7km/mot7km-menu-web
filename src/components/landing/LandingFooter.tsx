'use client';

import {
  useRef,
  useState,
  useCallback,
  type MouseEvent,
  type PointerEvent,
} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import {
  motion,
  useInView,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion';
import {
  MessageCircle,
  ArrowUpRight,
  ArrowUp,
  Languages,
  MapPin,
  Mail,
  Copy,
  Check,
} from 'lucide-react';
import { MOT7KM_BRAND, buildWhatsAppUrl } from '@/lib/constants';
import { getStoredReferral } from '@/lib/referral';
import LtrNumber from '@/components/landing/ui/LtrNumber';

interface LandingFooterProps {
  onScrollTo?: (sectionId: string) => void;
  onRequestDemo?: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const WORDMARK_LETTERS = MOT7KM_BRAND.nameEn.split('');

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" className="fill-current stroke-none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07Z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5a2.01 2.01 0 1 0 0 4.02 2.01 2.01 0 0 0 0-4.02ZM20.44 13.02c0-3.04-1.62-4.46-3.79-4.46-1.75 0-2.53.96-2.97 1.64V8.5H10.3c.04.96 0 11 0 11h3.38v-6.14c0-.33.02-.66.12-.89.26-.66.86-1.35 1.87-1.35 1.32 0 1.85 1.01 1.85 2.49v5.89h3.38v-6.48Z" />
    </svg>
  );
}

export function LandingFooter(_props: LandingFooterProps) {
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const pathname = usePathname();
  const router = useRouter();
  const year = new Date().getFullYear();

  const prefersReducedMotion = useReducedMotion();
  const allowMotion = !prefersReducedMotion;

  const [copiedHandle, setCopiedHandle] = useState(false);
  const [isMarkHovered, setIsMarkHovered] = useState(false);

  const footerRef = useRef<HTMLElement>(null);
  const monumentRef = useRef<HTMLDivElement>(null);
  const textStageRef = useRef<HTMLDivElement>(null);

  const isMonumentInView = useInView(monumentRef, { once: false, amount: 0.15 });
  const showMonument = !allowMotion || isMonumentInView;

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    mass: 0.35,
  });

  const topBeamScaleX = useTransform(smoothProgress, [0, 0.85], allowMotion ? [0.25, 1] : [1, 1]);
  const topBeamOpacity = useTransform(smoothProgress, [0, 0.7], allowMotion ? [0.35, 1] : [1, 1]);
  const glowOpacity = useTransform(smoothProgress, [0, 1], allowMotion ? [0.28, 0.92] : [0.7, 0.7]);
  const glowScale = useTransform(smoothProgress, [0, 1], allowMotion ? [0.9, 1.05] : [1, 1]);

  const supportMsg = isRtl
    ? 'أهلاً متحكم، محتاج مساعدة بخصوص منيو مطعمي'
    : 'Hello Mot7km, I need help with my restaurant menu';

  const handleWhatsAppClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      const refCode = getStoredReferral()?.ref;
      if (refCode) {
        event.currentTarget.href = buildWhatsAppUrl(supportMsg, refCode);
      }
    },
    [supportMsg]
  );

  const handleScrollTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: allowMotion ? 'smooth' : 'auto' });
  }, [allowMotion]);

  const handleCopyHandle = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(MOT7KM_BRAND.handle);
      setCopiedHandle(true);
      window.setTimeout(() => setCopiedHandle(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  }, []);

  const handleWordmarkPointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (!allowMotion || event.pointerType === 'touch') return;
      const stage = textStageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      stage.style.setProperty('--fx', `${event.clientX - rect.left}px`);
      stage.style.setProperty('--fy', `${event.clientY - rect.top}px`);
    },
    [allowMotion]
  );

  const switchLocale = useCallback(
    (nextLocale: 'ar' | 'en') => {
      if (nextLocale === locale) return;
      const cleanPath = pathname.replace(/^\/(ar|en)/, '');
      router.push(`/${nextLocale}${cleanPath || ''}`);
    },
    [locale, pathname, router]
  );

  // Every primary & legal link points cleanly to the canonical website https://mot7km.store
  const productLinks = [
    { href: `${MOT7KM_BRAND.domain}/`, ar: 'الرئيسية', en: 'Home' },
    { href: `${MOT7KM_BRAND.domain}/features`, ar: 'المميزات', en: 'Features' },
    { href: `${MOT7KM_BRAND.domain}/demo`, ar: 'نماذج حيّة', en: 'Live Demos' },
    { href: `${MOT7KM_BRAND.domain}/pricing`, ar: 'الأسعار', en: 'Pricing' },
    { href: `${MOT7KM_BRAND.domain}/blog`, ar: 'المدونة', en: 'Blog' },
  ] as const;

  const supportLinks = [
    { href: `${MOT7KM_BRAND.domain}/contact`, ar: 'تواصل معنا', en: 'Contact Us' },
    { href: `${MOT7KM_BRAND.domain}/about`, ar: 'عن متحكم', en: 'About Mot7km' },
    { href: `${MOT7KM_BRAND.domain}/privacy`, ar: 'سياسة الخصوصية', en: 'Privacy Policy' },
    { href: `${MOT7KM_BRAND.domain}/terms`, ar: 'الشروط والأحكام', en: 'Terms of Service' },
    { href: `${MOT7KM_BRAND.domain}/usage`, ar: 'سياسة الاستخدام', en: 'Acceptable Use' },
    { href: `${MOT7KM_BRAND.domain}/delete-account`, ar: 'حذف الحساب والبيانات', en: 'Delete Account' },
  ] as const;

  const socialItems = [
    {
      href: MOT7KM_BRAND.socials.instagram,
      name: 'Instagram',
      noteAr: 'ريلز ونماذج',
      noteEn: 'Reels & demos',
      Icon: InstagramIcon,
    },
    {
      href: MOT7KM_BRAND.socials.facebook,
      name: 'Facebook',
      noteAr: 'التحديثات',
      noteEn: 'Updates',
      Icon: FacebookIcon,
    },
    {
      href: MOT7KM_BRAND.socials.tiktok,
      name: 'TikTok',
      noteAr: 'فيديوهات',
      noteEn: 'Short clips',
      Icon: TikTokIcon,
    },
    {
      href: MOT7KM_BRAND.socials.linkedin,
      name: 'LinkedIn',
      noteAr: 'الرسمية',
      noteEn: 'Company page',
      Icon: LinkedInIcon,
    },
  ] as const;

  return (
    <footer
      ref={footerRef}
      dir={isRtl ? 'rtl' : 'ltr'}
      className="mot7km-obsidian relative overflow-hidden bg-[#040813]! text-(--text-primary) pt-14 sm:pt-16 pb-8"
    >
      {/* Top Scroll-Reactive Luminous Horizon Divider */}
      <div aria-hidden="true" className="pointer-events-none absolute top-0 inset-x-0 h-[1.5px] z-20">
        <div className="divider-hairline absolute inset-x-0 top-1/2 -translate-y-1/2" />
        <motion.div
          style={{ scaleX: topBeamScaleX, opacity: topBeamOpacity }}
          className="w-full h-full origin-center bg-linear-to-r from-transparent via-[#38BDF8]/80 to-transparent shadow-[0_0_16px_rgba(56,189,248,0.55)]"
        />
      </div>

      {/* Subtle Bottom Horizon Ambient Glow */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: glowOpacity, scale: glowScale }}
        className="pointer-events-none absolute -bottom-24 left-1/2 -translate-x-1/2 w-[92%] max-w-[82rem] h-[25rem] -z-0 will-change-transform"
      >
        <div
          className="w-full h-full"
          style={{
            background:
              'radial-gradient(ellipse 68% 58% at 50% 80%, rgba(24,138,194,0.22) 0%, rgba(16,107,163,0.08) 46%, transparent 74%)',
          }}
        />
      </motion.div>

      <div className="relative z-10 mx-auto w-full max-w-(--container-max) px-4 sm:px-6 lg:px-8">
        {/* TOP UTILITY STRIP: Brand Lockup + Quick Actions + Back to Top */}
        <div className="pb-10 mb-10 border-b border-white/8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <Link
            href={`/${locale}`}
            onClick={(e) => {
              if (document.getElementById('hero')) {
                e.preventDefault();
                handleScrollTop();
              }
            }}
            className="flex items-center gap-3 group w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--mot7km-glow) rounded-full"
          >
            <Image
              src="/assets/logo/mot7km_logo%20(2).png"
              alt="Mot7km Logo"
              width={36}
              height={36}
              loading="lazy"
              className="h-9 w-9 object-contain shrink-0 transition-transform duration-300 ease-out group-hover:rotate-12 group-hover:scale-105"
            />
            <div className="leading-tight">
              <div dir="ltr" className="font-latin font-extrabold text-xl tracking-tight text-white group-hover:text-(--mot7km-glow) transition-colors [unicode-bidi:isolate]">
                {MOT7KM_BRAND.nameEn}
              </div>
              <div className="text-[11px] text-(--text-muted)">
                {isRtl ? 'متحكم • منيو QR ذكي' : MOT7KM_BRAND.tagline}
              </div>
            </div>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={buildWhatsAppUrl(supportMsg)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleWhatsAppClick}
              aria-label={
                isRtl
                  ? `تواصل مباشر مع متحكم عبر واتساب ${MOT7KM_BRAND.whatsappDisplay}`
                  : `Direct WhatsApp contact with Mot7km ${MOT7KM_BRAND.whatsappDisplay}`
              }
              className="inline-flex items-center gap-2 min-h-[40px] px-4 rounded-full bg-(--whatsapp-green)/12 hover:bg-(--whatsapp-green)/20 border border-(--whatsapp-green)/32 text-xs font-semibold text-(--color-whatsapp) transition-all hover-elevate"
            >
              <MessageCircle size={14} className="shrink-0" aria-hidden="true" />
              <LtrNumber>{MOT7KM_BRAND.whatsappDisplay}</LtrNumber>
            </a>

            <a
              href={MOT7KM_BRAND.adminDomain}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-white/3.5 hover:bg-white/8 border border-white/10 hover:border-white/20 text-xs font-medium text-(--text-secondary) hover:text-white transition-all hover-elevate"
            >
              <span>{isRtl ? 'لوحة التحكم' : 'Owner Dashboard'}</span>
              <ArrowUpRight size={13} className="text-(--sky-soft)" />
            </a>

            <button
              type="button"
              onClick={handleScrollTop}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-white/3.5 hover:bg-white/8 border border-white/10 text-xs font-medium text-(--text-secondary) hover:text-white transition-all cursor-pointer"
            >
              <span>{isRtl ? 'أعلى الصفحة' : 'Top'}</span>
              <ArrowUp size={13} className="text-(--sky-soft)" />
            </button>
          </div>
        </div>

        {/* LAYER 1: 4-Column Architectural Grid (All links pointing to https://mot7km.store) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 mb-10">
          {/* Column 1: Brand Statement + Language Switch + Location/Email */}
          <div className="lg:col-span-4 space-y-5">
            <p className="text-sm text-(--text-secondary) leading-[1.78] max-w-[34ch]">
              {isRtl
                ? 'حوّل منيو مطعمك الورقي لمنيو QR فخم بألوان اللوجو بالذكاء الاصطناعي مع تعديل أسعار جماعي وطلبات واتساب بـ 0% عمولة.'
                : 'Convert your paper menu into a logo-matched AI QR menu with bulk pricing, 24h undo, and 0% commission WhatsApp orders.'}
            </p>

            {/* Glass Language Pill Toggle */}
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/3.5 border border-white/10">
              <Languages size={14} className="ms-2 me-1 text-(--text-muted)" aria-hidden="true" />
              <button
                type="button"
                onClick={() => switchLocale('ar')}
                className={`min-h-[32px] px-3.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  isRtl ? 'bg-(--brand-ocean)/45 text-white ring-1 ring-inset ring-(--mot7km-glow)/40' : 'text-(--text-muted) hover:text-white'
                }`}
              >
                العربية
              </button>
              <button
                type="button"
                onClick={() => switchLocale('en')}
                className={`min-h-[32px] px-3.5 rounded-full text-xs font-semibold font-latin transition-colors cursor-pointer ${
                  !isRtl ? 'bg-(--brand-ocean)/45 text-white ring-1 ring-inset ring-(--mot7km-glow)/40' : 'text-(--text-muted) hover:text-white'
                }`}
              >
                English
              </button>
            </div>

            <div className="space-y-2 text-xs text-(--text-muted)">
              <div className="flex items-center gap-2">
                <MapPin size={13.5} className="text-(--sky-soft) shrink-0" />
                <span>
                  {isRtl ? 'القاهرة، مصر • تفعيل فوري عبر InstaPay' : 'Cairo, Egypt • Fast InstaPay activation'}
                </span>
              </div>
              <a
                href={`mailto:${MOT7KM_BRAND.email}`}
                className="inline-flex items-center gap-2 hover:text-white transition-colors"
              >
                <Mail size={13.5} className="text-(--sky-soft) shrink-0" />
                <LtrNumber>{MOT7KM_BRAND.email}</LtrNumber>
              </a>
            </div>
          </div>

          {/* Column 2: Main Pages on mot7km.store */}
          <div className="lg:col-span-2">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-white mb-4">
              {isRtl ? 'الصفحات' : 'Pages'}
            </h4>
            <ul className="space-y-2.5 text-sm text-(--text-secondary)">
              {productLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                  >
                    <span>{isRtl ? link.ar : link.en}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Support & Legal on mot7km.store */}
          <div className="lg:col-span-3">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-white mb-4">
              {isRtl ? 'الدعم والقانوني' : 'Support & Legal'}
            </h4>
            <ul className="space-y-2.5 text-sm text-(--text-secondary)">
              {supportLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                  >
                    <span>{isRtl ? link.ar : link.en}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Official Socials (@mot7km) */}
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h4 className="font-display font-bold text-xs uppercase tracking-wider text-white">
                {isRtl ? 'تابع متحكم' : 'Follow Mot7km'}
              </h4>
              <button
                type="button"
                onClick={handleCopyHandle}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-(--sky-soft) hover:text-white transition-colors cursor-pointer"
              >
                <LtrNumber>{MOT7KM_BRAND.handle}</LtrNumber>
                {copiedHandle ? (
                  <Check size={12} className="text-(--teal-soft)" />
                ) : (
                  <Copy size={12} className="opacity-75" />
                )}
              </button>
            </div>
            <ul className="space-y-2">
              {socialItems.map(({ href, name, noteAr, noteEn, Icon }) => (
                <li key={name}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 py-1.5 text-sm text-(--text-secondary) hover:text-white transition-colors"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-full bg-white/4 group-hover:bg-(--brand-ocean)/28 border border-white/10 group-hover:border-(--mot7km-glow)/40 flex items-center justify-center text-(--text-secondary) group-hover:text-(--sky-soft) transition-colors shrink-0">
                        <Icon />
                      </span>
                      <span className="font-latin font-medium">{name}</span>
                      <span className="text-xs text-(--text-muted)">
                        · {isRtl ? noteAr : noteEn}
                      </span>
                    </span>
                    <ArrowUpRight
                      size={14}
                      className="text-(--text-muted) group-hover:text-(--sky-soft) transition-colors shrink-0"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* LAYER 2 & 3: Monumental Mot7km Emblem + Wordmark + Horizon Reflection */}
        <div
          ref={monumentRef}
          aria-hidden="true"
          className="relative flex flex-col items-center justify-center pt-6 pb-5 sm:pt-9 sm:pb-6"
        >
          <div
            onPointerMove={handleWordmarkPointerMove}
            onPointerEnter={() => setIsMarkHovered(true)}
            onPointerLeave={() => setIsMarkHovered(false)}
            onClick={handleScrollTop}
            title={isRtl ? 'العودة لأعلى الصفحة' : 'Back to top'}
            className="group/mark relative inline-flex items-center justify-center gap-[clamp(0.75rem,2.4vw,2.5rem)] select-none px-8 sm:px-14 py-2 sm:py-3 cursor-pointer"
            dir="ltr"
            style={{
              perspective: '900px',
              clipPath: 'inset(-64px -120px 0px -120px)',
            }}
          >
            <motion.div
              initial={allowMotion ? { y: '100%', opacity: 0, scale: 0.86, rotate: -10 } : false}
              animate={
                showMonument
                  ? { y: '0%', opacity: 1, scale: 1, rotate: 0 }
                  : { y: '100%', opacity: 0, scale: 0.86, rotate: -10 }
              }
              transition={{ duration: 0.85, ease: EASE_OUT_EXPO }}
              className="relative shrink-0 will-change-transform"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-5 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.16)_0%,transparent_68%)] opacity-30 group-hover/mark:opacity-95 transition-opacity duration-500"
              />
              <Image
                src="/assets/logo/mot7km_logo%20(2).png"
                alt=""
                width={180}
                height={180}
                loading="lazy"
                className="relative z-10 w-[clamp(2.8rem,9.5vw,9.5rem)] h-[clamp(2.8rem,9.5vw,9.5rem)] object-contain opacity-[0.26] group-hover/mark:opacity-95 group-hover/mark:rotate-12 group-hover/mark:scale-105 transition-all duration-500 ease-out drop-shadow-[0_14px_30px_rgba(2,6,23,0.85)]"
              />
            </motion.div>

            <div ref={textStageRef} className="relative inline-block">
              <div className="flex items-baseline justify-center">
                {WORDMARK_LETTERS.map((char, idx) => (
                  <motion.span
                    key={`${char}-${idx}`}
                    initial={allowMotion ? { y: '110%', opacity: 0, rotateX: 24 } : false}
                    animate={
                      showMonument
                        ? { y: '0%', opacity: 1, rotateX: 0 }
                        : { y: '110%', opacity: 0, rotateX: 24 }
                    }
                    transition={{
                      duration: 0.82,
                      delay: showMonument ? 0.06 + idx * 0.065 : 0,
                      ease: EASE_OUT_EXPO,
                    }}
                    className="inline-block font-latin font-extrabold tracking-[-0.045em] leading-[0.96] text-[clamp(3.1rem,11.8vw,11.8rem)] bg-clip-text text-transparent drop-shadow-[0_14px_34px_rgba(2,6,23,0.85)] will-change-transform"
                    style={{
                      transformOrigin: '50% 100%',
                      backgroundImage:
                        'linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(186,230,253,0.12) 45%, rgba(56,189,248,0.05) 82%, transparent 100%)',
                    }}
                  >
                    {char}
                  </motion.span>
                ))}
              </div>

              {allowMotion && (
                <span
                  className="pointer-events-none absolute inset-0 flex items-baseline justify-center font-latin font-extrabold tracking-[-0.045em] leading-[0.96] text-[clamp(3.1rem,11.8vw,11.8rem)] bg-linear-to-b from-white via-[#BAE6FD] to-[#188AC2] bg-clip-text text-transparent opacity-0 group-hover/mark:opacity-100 transition-opacity duration-300"
                  style={{
                    WebkitMaskImage:
                      'radial-gradient(280px circle at var(--fx, -400px) var(--fy, -400px), rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.5) 40%, transparent 72%)',
                    maskImage:
                      'radial-gradient(280px circle at var(--fx, -400px) var(--fy, -400px), rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.5) 40%, transparent 72%)',
                  }}
                >
                  {MOT7KM_BRAND.nameEn}
                </span>
              )}
            </div>
          </div>

          {/* Luminous Horizon Baseline Beam */}
          <motion.div
            initial={allowMotion ? { scaleX: 0, opacity: 0 } : false}
            animate={showMonument ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
            transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
            className="h-px w-full max-w-[62rem] mx-auto bg-linear-to-r from-transparent via-[#38BDF8]/65 to-transparent shadow-[0_0_22px_rgba(56,189,248,0.6)] origin-center"
          />

          {/* Mirrored Horizon Floor Reflection */}
          <motion.div
            initial={allowMotion ? { opacity: 0 } : false}
            animate={{ opacity: showMonument ? (isMarkHovered ? 0.21 : 0.1) : 0 }}
            transition={{ duration: isMarkHovered ? 0.35 : 0.65, ease: EASE_OUT_EXPO }}
            dir="ltr"
            className="relative w-full h-7 sm:h-11 overflow-hidden flex items-start justify-center pointer-events-none select-none"
            style={{
              WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.72) 0%, transparent 90%)',
              maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.72) 0%, transparent 90%)',
            }}
          >
            <div className="inline-flex items-start justify-center gap-[clamp(0.75rem,2.4vw,2.5rem)]">
              <Image
                src="/assets/logo/mot7km_logo%20(2).png"
                alt=""
                width={180}
                height={180}
                loading="lazy"
                className="w-[clamp(2.8rem,9.5vw,9.5rem)] h-[clamp(2.8rem,9.5vw,9.5rem)] object-contain scale-y-[-1] -translate-y-[22%] opacity-45 shrink-0"
              />
              <span className="font-latin font-extrabold tracking-[-0.045em] leading-[0.8] text-[clamp(3.1rem,11.8vw,11.8rem)] text-[#BAE6FD] scale-y-[-1] -translate-y-[18%]">
                {MOT7KM_BRAND.nameEn}
              </span>
            </div>
          </motion.div>

          <span
            dir="ltr"
            className="font-latin text-[10px] sm:text-[11px] font-semibold tracking-[0.38em] uppercase text-(--sky-soft)/50 -mt-1"
          >
            {MOT7KM_BRAND.tagline}
          </span>
        </div>

        {/* Bottom Copyright & Live Domains Bar */}
        <div className="pt-6 border-t border-white/8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-(--text-muted)">
          <p>
            {isRtl ? (
              <>
                جميع الحقوق محفوظة لـ متحكم (
                <span dir="ltr" className="font-latin inline-block [unicode-bidi:isolate]">
                  {MOT7KM_BRAND.nameEn}
                </span>
                ) © <LtrNumber>{year}</LtrNumber>
              </>
            ) : (
              <>
                © <LtrNumber>{year}</LtrNumber> {MOT7KM_BRAND.nameEn}. All rights reserved.
              </>
            )}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 font-mono text-[11px]">
            <a href={MOT7KM_BRAND.domain} className="hover:text-white transition-colors">
              mot7km.store
            </a>
            <span aria-hidden="true" className="opacity-35">·</span>
            <a href={MOT7KM_BRAND.menuDomain} className="hover:text-white transition-colors">
              menu.mot7km.store
            </a>
            <span aria-hidden="true" className="opacity-35">·</span>
            <a
              href={MOT7KM_BRAND.adminDomain}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              admin.mot7km.store
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export const Footer = LandingFooter;
export default LandingFooter;
