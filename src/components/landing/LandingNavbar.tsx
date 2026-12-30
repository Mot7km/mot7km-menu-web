'use client';

import {
  useState,
  useEffect,
  useCallback,
  useRef,
  type MouseEvent,
  type PointerEvent,
} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useLocale } from 'next-intl';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Menu,
  X,
  Languages,
  ArrowRight,
  ArrowUpRight,
  Layers,
  Sparkles,
  PlayCircle,
  CreditCard,
  HelpCircle,
} from 'lucide-react';
import { MOT7KM_BRAND, buildWhatsAppUrl } from '@/lib/constants';
import { getStoredReferral } from '@/lib/referral';

export const LANDING_NAV_OFFSET = 80;

interface LandingNavbarProps {
  onScrollTo?: (sectionId: string) => void;
  onRequestDemo?: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const TRIAL_MESSAGE_AR =
  'أهلاً متحكم، عايز أجرب باقة Pro Brand 14 يوم مجاناً لمنيو مطعمي';
const TRIAL_MESSAGE_EN =
  'Hello Mot7km, I want to start the 14-day free Pro Brand trial for my restaurant menu';

const NAV_SECTIONS = [
  {
    id: 'how-it-works',
    labelAr: 'كيف يعمل',
    labelEn: 'How It Works',
    icon: Layers,
  },
  {
    id: 'features',
    labelAr: 'المميزات',
    labelEn: 'Features',
    icon: Sparkles,
  },
  {
    id: 'clients',
    labelAr: 'نماذج حيّة',
    labelEn: 'Live Menus',
    icon: PlayCircle,
  },
  {
    id: 'plans',
    labelAr: 'الأسعار',
    labelEn: 'Pricing',
    icon: CreditCard,
  },
  {
    id: 'faq',
    labelAr: 'الأسئلة',
    labelEn: 'FAQ',
    icon: HelpCircle,
  },
] as const;

export function LandingNavbar({ onScrollTo }: LandingNavbarProps) {
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const pathname = usePathname();
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const navPillRef = useRef<HTMLDivElement>(null);

  const isLandingPage = pathname === `/${locale}` || pathname === '/';
  const trialMessage = isRtl ? TRIAL_MESSAGE_AR : TRIAL_MESSAGE_EN;
  const trialHref = buildWhatsAppUrl(trialMessage);

  // Scroll state & throttled ScrollSpy for in-page sections
  useEffect(() => {
    let ticking = false;

    const updateScrollState = () => {
      const y = window.scrollY;
      setIsScrolled(y > 16);

      if (!isLandingPage) {
        setActiveSection(null);
        ticking = false;
        return;
      }

      if (y < 160) {
        setActiveSection(null);
        ticking = false;
        return;
      }

      const probe = y + LANDING_NAV_OFFSET + 120;
      let matched: string | null = null;
      for (let i = NAV_SECTIONS.length - 1; i >= 0; i--) {
        const el = document.getElementById(NAV_SECTIONS[i].id);
        if (el && probe >= el.offsetTop) {
          matched = NAV_SECTIONS[i].id;
          break;
        }
      }
      setActiveSection(matched);
      ticking = false;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateScrollState);
    };

    updateScrollState();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isLandingPage]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  const handlePillPointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (prefersReducedMotion || event.pointerType === 'touch') return;
      const el = navPillRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--nx', `${event.clientX - rect.left}px`);
      el.style.setProperty('--ny', `${event.clientY - rect.top}px`);
    },
    [prefersReducedMotion]
  );

  const handleGoTop = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      setMobileMenuOpen(false);
      if (isLandingPage) {
        event.preventDefault();
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      }
    },
    [isLandingPage, prefersReducedMotion]
  );

  const handleSectionClick = useCallback(
    (sectionId: string) => {
      setMobileMenuOpen(false);
      if (isLandingPage) {
        if (onScrollTo) {
          onScrollTo(sectionId);
          return;
        }
        const el = document.getElementById(sectionId);
        if (el) {
          const top =
            el.getBoundingClientRect().top + window.scrollY - LANDING_NAV_OFFSET;
          window.scrollTo({
            top,
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
          });
        }
      } else {
        router.push(`/${locale}#${sectionId}`);
      }
    },
    [isLandingPage, onScrollTo, prefersReducedMotion, router, locale]
  );

  const handleTrialClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      const refCode = getStoredReferral()?.ref;
      if (refCode) {
        event.currentTarget.href = buildWhatsAppUrl(trialMessage, refCode);
      }
      setMobileMenuOpen(false);
    },
    [trialMessage]
  );

  const toggleLanguage = useCallback(() => {
    setMobileMenuOpen(false);
    const nextLocale = isRtl ? 'en' : 'ar';
    const cleanPath = pathname.replace(/^\/(ar|en)/, '');
    router.push(`/${nextLocale}${cleanPath || ''}`);
  }, [isRtl, pathname, router]);

  return (
    <header
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`mot7km-obsidian bg-transparent! fixed top-0 inset-x-0 z-50 pointer-events-none transition-[padding] duration-300 ${
        isScrolled ? 'pt-2.5' : 'pt-4'
      }`}
    >
      {/* Scroll-activated top dark obsidian scrim */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 inset-x-0 h-24 -z-10 transition-opacity duration-300 ${
          isScrolled ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'linear-gradient(180deg, rgba(4, 8, 19, 0.90) 0%, rgba(4, 8, 19, 0.48) 58%, transparent 100%)',
        }}
      />

      <div className="mx-auto w-full max-w-(--container-max) px-4 sm:px-6 lg:px-8 flex items-center justify-between pointer-events-auto relative">
        {/* Untouched Official Mot7km Lockup + Rotate-12 Hover + Click-to-Top */}
        <Link
          href={`/${locale}`}
          onClick={handleGoTop}
          aria-label={isRtl ? 'متحكم - العودة للأعلى' : 'Mot7km - Back to top'}
          className="flex items-center gap-2 sm:gap-3 shrink-0 group py-1 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--mot7km-glow)"
        >
          <div className="relative flex items-center justify-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full bg-(--brand-sky)/25 blur-md scale-125 group-hover:bg-(--mot7km-glow)/40 transition-all duration-500"
            />
            <Image
              src="/assets/logo/mot7km_logo%20(2).png"
              alt="Mot7km Logo"
              width={36}
              height={36}
              loading="eager"
              className="h-8 lg:h-9 w-8 lg:w-9 object-contain shrink-0 relative z-10 transition-transform duration-300 ease-out group-hover:rotate-12 group-hover:scale-105"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <span
              dir="ltr"
              className="font-latin font-extrabold tracking-tight text-lg lg:text-xl text-(--text-primary) group-hover:text-(--mot7km-glow) transition-colors duration-200 [unicode-bidi:isolate]"
            >
              {MOT7KM_BRAND.nameEn}
            </span>
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-(--color-success) opacity-60" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-(--color-success)" />
            </span>
          </div>
        </Link>

        {/* CENTER (Desktop): Machined Obsidian Glass Nav Pill for In-Page Sections */}
        <div
          ref={navPillRef}
          onPointerMove={handlePillPointerMove}
          className="hidden lg:block group/navpill relative overflow-hidden rounded-full p-px shadow-[0_16px_44px_rgba(2,6,23,0.72),0_2px_10px_rgba(2,6,23,0.5)]"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.06) 55%, rgba(255,255,255,0.03) 100%)',
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 group-hover/navpill:opacity-100 transition-opacity duration-300"
            style={{
              background:
                'radial-gradient(240px circle at var(--nx, -300px) var(--ny, -300px), rgba(125,211,252,0.85), rgba(56,189,248,0.28) 45%, transparent 72%)',
            }}
          />

          <nav
            aria-label={isRtl ? 'أقسام الصفحة' : 'Page sections'}
            onMouseLeave={() => setHoveredId(null)}
            className="relative z-10 flex items-center gap-0.5 p-1.5 rounded-full backdrop-blur-2xl"
            style={{
              background:
                'linear-gradient(180deg, rgba(14,22,42,0.88) 0%, rgba(6,11,24,0.94) 100%)',
            }}
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-0 inset-x-10 h-px bg-linear-to-r from-transparent to-transparent transition-colors duration-300 ${
                isScrolled ? 'via-[#7DD3FC]/55' : 'via-white/25'
              }`}
            />

            {NAV_SECTIONS.map((item) => {
              const active = activeSection === item.id;
              const hovered = hoveredId === item.id && !active;

              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setHoveredId(item.id)}
                  onClick={() => handleSectionClick(item.id)}
                  aria-current={active ? 'location' : undefined}
                  className={`relative px-4 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--mot7km-glow) ${
                    active
                      ? 'font-semibold text-white'
                      : 'font-medium text-(--text-muted) hover:text-(--text-primary)'
                  }`}
                >
                  {hovered && (
                    <motion.span
                      layoutId="lp-navbar-hover-pill"
                      transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                      className="absolute inset-0 rounded-full bg-white/5.5"
                    />
                  )}
                  {active && (
                    <motion.span
                      layoutId="lp-navbar-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full overflow-hidden ring-1 ring-inset ring-white/14 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(2,6,23,0.48)]"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.045) 100%)',
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-0"
                        style={{
                          background:
                            'radial-gradient(75% 95% at 50% 0%, rgba(56,189,248,0.24) 0%, transparent 75%)',
                        }}
                      />
                      <span
                        aria-hidden="true"
                        className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-px bg-linear-to-r from-transparent via-[#7DD3FC]/90 to-transparent"
                      />
                    </motion.span>
                  )}
                  <span className="relative z-10">
                    {isRtl ? item.labelAr : item.labelEn}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* END ACTIONS: 1-Click Glass Language Toggle + WhatsApp Primary CTA */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={isRtl ? 'Switch to English' : 'التبديل للعربية'}
            className="inline-flex items-center justify-center gap-1.5 h-10 px-3.5 rounded-full bg-[linear-gradient(180deg,rgba(14,22,42,0.88)_0%,rgba(6,11,24,0.94)_100%)] hover:bg-(--bg-surface) backdrop-blur-2xl border border-white/12 hover:border-(--mot7km-glow)/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_8px_24px_rgba(2,6,23,0.5)] text-xs font-semibold text-(--text-secondary) hover:text-white transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--mot7km-glow)"
          >
            <Languages size={15} aria-hidden="true" />
            <span className={isRtl ? 'font-latin' : ''}>
              {isRtl ? 'EN' : 'عربي'}
            </span>
          </button>

          <a
            href={trialHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleTrialClick}
            className="inline-flex items-center gap-2 h-10 px-5 rounded-full btn-primary btn-shimmer font-display font-bold text-[0.8125rem] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--mot7km-glow)"
          >
            <span>{isRtl ? 'جرّب 14 يوم مجاناً' : 'Try 14 Days Free'}</span>
            <ArrowRight size={14} aria-hidden="true" className="rtl:rotate-180 shrink-0" />
          </a>
        </div>

        {/* MOBILE & TABLET CONTROLS (< 1024px) */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={isRtl ? 'Switch to English' : 'التبديل للعربية'}
            className="inline-flex items-center justify-center gap-1 min-w-[44px] h-10 px-3 rounded-full bg-[#060B18]/88 backdrop-blur-xl border border-white/12 text-xs font-semibold text-(--text-secondary) cursor-pointer"
          >
            <Languages size={15} aria-hidden="true" />
            <span className={isRtl ? 'font-latin' : ''}>
              {isRtl ? 'EN' : 'عربي'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={isRtl ? 'فتح القائمة' : 'Toggle menu'}
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#060B18]/88 backdrop-blur-xl border border-white/12 text-white cursor-pointer"
          >
            {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {/* MOBILE / TABLET STAGGERED OBSIDIAN DRAWER */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#02050D]/75 backdrop-blur-sm z-40 pointer-events-auto lg:hidden"
            />
            <motion.nav
              aria-label={isRtl ? 'قائمة الموبايل' : 'Mobile navigation'}
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
              className="fixed top-[72px] inset-x-4 z-50 pointer-events-auto lg:hidden rounded-3xl p-px shadow-[0_28px_72px_rgba(2,6,23,0.92)]"
              style={{
                background:
                  'linear-gradient(180deg, rgba(255,255,255,0.20) 0%, rgba(56,189,248,0.18) 100%)',
              }}
            >
              <div className="rounded-[23px] glass-obsidian p-4 space-y-2">
                {NAV_SECTIONS.map((item, idx) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;

                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: idx * 0.035 }}
                    >
                      <button
                        type="button"
                        onClick={() => handleSectionClick(item.id)}
                        className={`w-full flex items-center justify-between gap-3 min-h-[48px] px-4 rounded-2xl border text-sm font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-(--brand-ocean)/22 border-(--mot7km-glow)/40 text-white'
                            : 'bg-white/3 border-white/8 text-(--text-secondary) hover:text-white hover:bg-white/7'
                        }`}
                      >
                        <span className="inline-flex items-center gap-3">
                          <Icon
                            size={17}
                            className={
                              active
                                ? 'text-(--mot7km-glow) shrink-0'
                                : 'text-(--sky-soft) shrink-0'
                            }
                          />
                          <span>{isRtl ? item.labelAr : item.labelEn}</span>
                        </span>
                      </button>
                    </motion.div>
                  );
                })}

                <div className="pt-2 border-t border-white/8 grid grid-cols-2 gap-2">
                  <a
                    href={MOT7KM_BRAND.domain}
                    className="min-h-[44px] rounded-xl btn-secondary text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <span>mot7km.store</span>
                    <ArrowUpRight size={13} />
                  </a>
                  <a
                    href={MOT7KM_BRAND.adminDomain}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] rounded-xl btn-secondary text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <span>{isRtl ? 'لوحة التحكم' : 'Dashboard'}</span>
                    <ArrowUpRight size={13} />
                  </a>
                </div>

                <a
                  href={trialHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleTrialClick}
                  className="mt-1 w-full min-h-[48px] rounded-xl btn-primary btn-shimmer font-display font-bold text-sm inline-flex items-center justify-center gap-2"
                >
                  <span>{isRtl ? 'جرّب 14 يوم مجاناً' : 'Try 14 Days Free'}</span>
                  <ArrowRight size={15} className="rtl:rotate-180" />
                </a>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
