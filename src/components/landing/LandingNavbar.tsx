'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from 'next/navigation';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'framer-motion';
import {
  Menu,
  X,
  Moon,
  Sun,
  Globe,
  Check,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
} from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { useIsMounted } from '@/hooks/useClientSnapshot';

interface LandingNavbarProps {
  onScrollTo?: (sectionId: string) => void;
  onRequestDemo?: () => void;
}

export const LANDING_NAV_OFFSET = 80;

const APPLE_SPRING = { type: 'spring' as const, bounce: 0, duration: 0.35 };
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function LandingNavbar({ onScrollTo, onRequestDemo }: LandingNavbarProps) {
  const t = useTranslations('landing.navbar');
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const pathname = usePathname();
  const router = useRouter();
  const { setTheme, resolvedTheme } = useTheme();
  const mounted = useIsMounted();
  const prefersReducedMotion = useReducedMotion();

  const isDark = mounted && resolvedTheme === 'dark';
  const isLandingPage = pathname === `/${locale}` || pathname === '/';

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);

  const langMenuRef = useRef<HTMLDivElement>(null);

  // GPU-only scroll progress indicator (zero React re-renders)
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  const sections = useMemo(
    () => [
      { id: 'how-it-works', label: isRtl ? 'كيف يعمل' : 'How It Works' },
      { id: 'templates', label: isRtl ? 'القوالب' : 'Templates' },
      { id: 'features', label: t('features') },
      { id: 'clients', label: isRtl ? 'نماذج حية' : 'Live Menus' },
      { id: 'plans', label: t('plans') },
      { id: 'faq', label: isRtl ? 'الأسئلة' : 'FAQ' },
    ],
    [t, isRtl]
  );

  // Scroll state & ScrollSpy throttled via rAF
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = window.scrollY;
        setIsScrolled(y > 20);

        if (!isLandingPage) {
          ticking = false;
          return;
        }

        const scrollPosition = y + LANDING_NAV_OFFSET + 80;
        if (y < 160) {
          setActiveSection(null);
          ticking = false;
          return;
        }

        let matched: string | null = null;
        for (let i = sections.length - 1; i >= 0; i--) {
          const el = document.getElementById(sections[i].id);
          if (el && scrollPosition >= el.offsetTop) {
            matched = sections[i].id;
            break;
          }
        }
        setActiveSection(matched);
        ticking = false;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [sections, isLandingPage]);

  const currentActiveSection = isLandingPage ? activeSection : null;
  const showElevatedChrome = isScrolled || !isLandingPage || mobileMenuOpen;

  // Close language popover on outside click or Escape
  useEffect(() => {
    if (!isLangMenuOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setIsLangMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsLangMenuOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isLangMenuOpen]);

  // Lock body scroll and listen for Escape when mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const scrollToSection = useCallback(
    (sectionId: string) => {
      setMobileMenuOpen(false);

      if (onScrollTo) {
        onScrollTo(sectionId);
        return;
      }

      const el = document.getElementById(sectionId);
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY - LANDING_NAV_OFFSET;
        window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      } else {
        router.push(`/${locale}#${sectionId}`);
      }
    },
    [onScrollTo, router, locale, prefersReducedMotion]
  );

  const handlePrimaryCta = useCallback(() => {
    setMobileMenuOpen(false);
    if (onRequestDemo) {
      onRequestDemo();
    } else {
      router.push(`/${locale}#demo`);
    }
  }, [onRequestDemo, router, locale]);

  const toggleTheme = () => {
    setTheme(isDark ? 'light' : 'dark');
  };

  const switchLocale = (newLocale: string) => {
    setIsLangMenuOpen(false);
    setMobileMenuOpen(false);
    if (newLocale === locale) return;
    const cleanPath = pathname.replace(/^\/(ar|en)/, '');
    router.push(`/${newLocale}${cleanPath || ''}`);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,box-shadow] duration-200 ${
        showElevatedChrome
          ? 'border-b border-(--lp-border) bg-(--lp-nav-bg) backdrop-blur-2xl shadow-[0_6px_28px_-18px_rgba(17,24,39,0.22)]'
          : 'border-b border-transparent bg-(--lp-bg)/70 backdrop-blur-md'
      }`}
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
    >
      {/* Keyboard Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:inset-s-4 focus:z-60 focus:rounded-full focus:bg-(--lp-ink-btn) focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-(--lp-on-ink-btn) focus:shadow-lg"
      >
        {isRtl ? 'انتقل إلى المحتوى الرئيسي' : 'Skip to main content'}
      </a>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* 1. Brand Mark & Name */}
        <Link
          href={`/${locale}`}
          onClick={(e) => {
            if (document.getElementById('hero')) {
              e.preventDefault();
              scrollToSection('hero');
            }
          }}
          className="focus-ring inline-flex min-h-11 items-center gap-2.5 rounded-xl px-1.5 py-1 shrink-0 group"
        >
          <Image
            src="/assets/logo/mot7km_logo%20(2).png"
            alt={isRtl ? 'شعار متحكم' : 'Mot7km Logo'}
            width={34}
            height={34}
            priority
            className="h-8.5 w-8.5 object-contain transition-transform duration-200 group-hover:scale-105"
          />
          <span className="text-lg font-extrabold tracking-tight text-(--lp-ink)">
            {isRtl ? 'مُتحكِّم' : 'Mot7km'}
          </span>
        </Link>

        {/* 2. Center Segmented Navigation Rail (Desktop >= 1024px) */}
        <nav
          aria-label={isRtl ? 'التنقل الرئيسي' : 'Main navigation'}
          className={`hidden lg:flex items-center gap-0.5 rounded-full border p-1 transition-colors duration-200 ${
            showElevatedChrome
              ? 'border-(--lp-border) bg-(--lp-bg-alt)/80'
              : 'border-(--lp-border)/70 bg-(--lp-surface)/75'
          }`}
        >
          {sections.map((section) => {
            const isActive = currentActiveSection === section.id;
            return (
              <button
                key={section.id}
                type="button"
                aria-current={isActive ? 'location' : undefined}
                onClick={() => scrollToSection(section.id)}
                className={`focus-ring relative whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'text-(--lp-accent)'
                    : 'text-(--lp-ink-secondary) hover:text-(--lp-ink)'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="landing-nav-active-pill"
                    transition={prefersReducedMotion ? { duration: 0 } : APPLE_SPRING}
                    className="absolute inset-0 rounded-full bg-(--lp-surface) border border-(--lp-accent-border) shadow-[0_1px_3px_rgba(17,24,39,0.08)]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{section.label}</span>
              </button>
            );
          })}
        </nav>

        {/* 3. End Controls & Primary CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Scannable Language Switcher Pill */}
          <div ref={langMenuRef} className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setIsLangMenuOpen((open) => !open)}
              aria-label={t('toggleLanguage')}
              aria-expanded={isLangMenuOpen}
              aria-haspopup="menu"
              className="focus-ring inline-flex h-10 items-center gap-1.5 rounded-full border border-(--lp-border) bg-(--lp-surface)/85 hover:bg-(--lp-bg-alt) px-3 text-xs font-bold text-(--lp-ink-secondary) hover:text-(--lp-ink) transition-colors duration-150 cursor-pointer"
            >
              <Globe size={15} strokeWidth={2} className="text-(--lp-accent)" />
              <span>{isRtl ? 'AR' : 'EN'}</span>
              <ChevronDown
                size={13}
                strokeWidth={2.25}
                className={`transition-transform duration-150 ${isLangMenuOpen ? 'rotate-180' : ''}`}
              />
            </button>

            <AnimatePresence>
              {isLangMenuOpen && (
                <motion.div
                  role="menu"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 }}
                  animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: 0.15, ease: EASE_OUT }}
                  style={{ transformOrigin: isRtl ? 'top left' : 'top right' }}
                  className="absolute inset-e-0 mt-2 w-36 overflow-hidden rounded-2xl border border-(--lp-border) bg-(--lp-surface) p-1.5 shadow-(--lp-shadow-card) z-50"
                >
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked={locale === 'ar'}
                    onClick={() => switchLocale('ar')}
                    className={`focus-ring flex min-h-10 w-full items-center justify-between rounded-xl px-3 text-start text-sm font-semibold transition-colors cursor-pointer ${
                      locale === 'ar'
                        ? 'bg-(--lp-accent-soft) text-(--lp-accent)'
                        : 'text-(--lp-ink) hover:bg-(--lp-bg-alt)'
                    }`}
                  >
                    <span>العربية</span>
                    {locale === 'ar' && <Check size={15} strokeWidth={2.25} />}
                  </button>
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked={locale === 'en'}
                    onClick={() => switchLocale('en')}
                    className={`focus-ring flex min-h-10 w-full items-center justify-between rounded-xl px-3 text-start text-sm font-semibold transition-colors cursor-pointer ${
                      locale === 'en'
                        ? 'bg-(--lp-accent-soft) text-(--lp-accent)'
                        : 'text-(--lp-ink) hover:bg-(--lp-bg-alt)'
                    }`}
                  >
                    <span>English</span>
                    {locale === 'en' && <Check size={15} strokeWidth={2.25} />}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Theme Toggle (44x44 touch target with smooth icon transition) */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={t('toggleTheme')}
            className="focus-ring inline-flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-(--lp-border) bg-(--lp-surface)/85 hover:bg-(--lp-bg-alt) text-(--lp-ink-secondary) hover:text-(--lp-ink) transition-colors duration-150 cursor-pointer"
          >
            {mounted ? (
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={isDark ? 'sun' : 'moon'}
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6, rotate: -25 }}
                  animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, rotate: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6, rotate: 25 }}
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                  className="flex items-center justify-center"
                >
                  {isDark ? (
                    <Sun size={17} strokeWidth={2} className="text-(--lp-star)" />
                  ) : (
                    <Moon size={17} strokeWidth={2} />
                  )}
                </motion.span>
              </AnimatePresence>
            ) : (
              <span className="h-4.5 w-4.5" aria-hidden="true" />
            )}
          </button>

          {/* Unified Primary CTA Pill (matches Hero & Mobile CTA) */}
          <button
            type="button"
            onClick={handlePrimaryCta}
            className="focus-ring hidden sm:inline-flex h-10 items-center gap-1.5 rounded-full bg-(--lp-primary) hover:bg-(--lp-primary-hover) px-4.5 text-sm font-bold text-(--lp-on-primary) shadow-[0_1px_2px_rgba(11,82,158,0.2)] transition-[background-color,transform] duration-150 active:scale-[0.96] cursor-pointer"
          >
            <span>{isRtl ? 'ابدأ مجاناً' : 'Start Free'}</span>
            <ArrowIcon size={15} strokeWidth={2.25} />
          </button>

          {/* Mobile & Tablet Drawer Toggle (44x44) */}
          <button
            type="button"
            className="focus-ring inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-full border border-(--lp-border) bg-(--lp-surface)/85 text-(--lp-ink) hover:bg-(--lp-bg-alt) transition-colors cursor-pointer"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label={t('toggleMenu')}
            aria-expanded={mobileMenuOpen}
            aria-controls="landing-mobile-menu"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={mobileMenuOpen ? 'close' : 'open'}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75, rotate: -15 }}
                animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, rotate: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75, rotate: 15 }}
                transition={{ duration: 0.14, ease: EASE_OUT }}
                className="flex items-center justify-center"
              >
                {mobileMenuOpen ? <X size={20} strokeWidth={2.2} /> : <Menu size={20} strokeWidth={2.2} />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* Subtle Scroll Progress Indicator (Landing Page only, GPU-only scaleX) */}
      {isLandingPage && !prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-(--lp-primary) transition-opacity duration-200 ${
            isScrolled ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            scaleX: smoothProgress,
            transformOrigin: isRtl ? 'right center' : 'left center',
          }}
        />
      )}

      {/* Mobile & Tablet Full Panel Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 top-16 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />

            <motion.div
              id="landing-mobile-menu"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              className="fixed inset-x-0 top-16 z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-b border-(--lp-border) bg-(--lp-surface) px-4 pt-4 pb-6 shadow-(--lp-shadow-stage) lg:hidden"
              style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom, 0px))' }}
            >
              <nav aria-label={isRtl ? 'قائمة الجوال' : 'Mobile navigation'} className="flex flex-col gap-1">
                {sections.map((section, idx) => {
                  const isActive = currentActiveSection === section.id;
                  return (
                    <motion.button
                      key={section.id}
                      type="button"
                      initial={prefersReducedMotion ? undefined : { opacity: 0, y: 10 }}
                      animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.2,
                        delay: prefersReducedMotion ? 0 : Math.min(idx * 0.045, 0.25),
                        ease: EASE_OUT,
                      }}
                      onClick={() => scrollToSection(section.id)}
                      className={`focus-ring flex min-h-12 w-full items-center justify-between rounded-2xl px-4 text-start text-base font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-(--lp-accent-soft) text-(--lp-accent)'
                          : 'text-(--lp-ink) hover:bg-(--lp-bg-alt)'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        {isActive && (
                          <span className="h-2 w-2 rounded-full bg-(--lp-primary)" aria-hidden="true" />
                        )}
                        <span>{section.label}</span>
                      </span>
                      <ArrowIcon size={16} className={isActive ? 'text-(--lp-accent)' : 'opacity-40'} />
                    </motion.button>
                  );
                })}
              </nav>

              <div className="my-4 h-px bg-(--lp-border)" />

              <div className="grid grid-cols-2 gap-2.5 mb-4">
                <button
                  type="button"
                  onClick={() => switchLocale(locale === 'ar' ? 'en' : 'ar')}
                  className="focus-ring flex min-h-11 items-center justify-center gap-2 rounded-xl border border-(--lp-border) bg-(--lp-bg-alt) px-3 text-sm font-semibold text-(--lp-ink) cursor-pointer"
                >
                  <Globe size={16} className="text-(--lp-accent)" />
                  <span>{locale === 'ar' ? 'English' : 'العربية'}</span>
                </button>

                <button
                  type="button"
                  onClick={toggleTheme}
                  className="focus-ring flex min-h-11 items-center justify-center gap-2 rounded-xl border border-(--lp-border) bg-(--lp-bg-alt) px-3 text-sm font-semibold text-(--lp-ink) cursor-pointer"
                >
                  {isDark ? (
                    <>
                      <Sun size={16} className="text-(--lp-star)" />
                      <span>{isRtl ? 'الوضع النهاري' : 'Light Mode'}</span>
                    </>
                  ) : (
                    <>
                      <Moon size={16} className="text-(--lp-accent)" />
                      <span>{isRtl ? 'الوضع الليلي' : 'Dark Mode'}</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={handlePrimaryCta}
                className="focus-ring flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-(--lp-primary) hover:bg-(--lp-primary-hover) px-6 text-base font-bold text-(--lp-on-primary) transition-transform active:scale-[0.97] cursor-pointer"
              >
                <span>{isRtl ? 'أنشئ المنيو الخاص بك مجاناً' : 'Create Your Free Menu'}</span>
                <ArrowIcon size={17} strokeWidth={2.25} />
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}

export default LandingNavbar;
