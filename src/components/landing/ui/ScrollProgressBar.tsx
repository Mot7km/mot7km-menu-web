'use client';

import { useState, useCallback } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useTransform,
  useMotionValueEvent,
  useReducedMotion,
} from 'framer-motion';
import { useLocale } from 'next-intl';
import { ArrowUp } from 'lucide-react';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function ScrollProgressBar() {
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  const barOpacity = useTransform(scrollYProgress, [0, 0.02], [0, 1]);
  const barX = useTransform(
    smoothProgress,
    [0, 1],
    isRtl ? ['100%', '0%'] : ['-100%', '0%']
  );

  const [showFloatingTop, setShowFloatingTop] = useState(false);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const shouldShow = latest > 0.22;
    setShowFloatingTop((prev) => (prev === shouldShow ? prev : shouldShow));
  });

  const handleScrollTop = useCallback(() => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [prefersReducedMotion]);

  return (
    <>
      <motion.div
        aria-hidden="true"
        style={{ opacity: barOpacity }}
        className="pointer-events-none fixed top-0 inset-x-0 z-60 h-[2.5px] bg-white/4 overflow-hidden"
      >
        <motion.div
          style={{ x: barX }}
          className="relative h-full w-full will-change-transform bg-linear-to-r from-(--brand-ocean) via-(--mot7km-glow) to-(--teal-soft)"
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute end-0 inset-y-0 w-16 shadow-[0_0_14px_rgba(125,211,252,0.95)] ${
              isRtl
                ? 'bg-linear-to-l from-transparent via-[#7DD3FC] to-white'
                : 'bg-linear-to-r from-transparent via-[#7DD3FC] to-white'
            }`}
          />
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {showFloatingTop && (
          <motion.button
            type="button"
            onClick={handleScrollTop}
            aria-label={isRtl ? 'العودة لأعلى الصفحة' : 'Back to top'}
            title={isRtl ? 'العودة لأعلى الصفحة' : 'Back to top'}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.85, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.85, y: 12 }
            }
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
            className="fixed bottom-5 end-5 sm:bottom-6 sm:end-6 z-40 w-11 h-11 rounded-full bg-[#070D1D]/88 backdrop-blur-xl border border-white/12 hover:border-(--mot7km-glow)/55 shadow-[0_14px_34px_rgba(2,6,23,0.78)] flex items-center justify-center group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--mot7km-glow)"
          >
            <svg
              viewBox="0 0 44 44"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full -rotate-90"
            >
              <circle
                cx="22"
                cy="22"
                r="20"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="1.75"
                fill="none"
              />
              <motion.circle
                cx="22"
                cy="22"
                r="20"
                stroke="#38BDF8"
                strokeWidth="1.75"
                strokeLinecap="round"
                fill="none"
                style={{ pathLength: smoothProgress }}
              />
            </svg>

            <ArrowUp
              size={16}
              aria-hidden="true"
              className="relative z-10 text-(--text-secondary) group-hover:text-white group-hover:-translate-y-0.5 transition-all duration-200"
            />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
