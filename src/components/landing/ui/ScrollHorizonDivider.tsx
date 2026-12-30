'use client';

import { useRef } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion';

interface ScrollHorizonDividerProps {
  variant?: 'sky' | 'gold';
  position?: 'bottom' | 'top';
  className?: string;
}

export default function ScrollHorizonDivider({
  variant = 'sky',
  position = 'bottom',
  className = '',
}: ScrollHorizonDividerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end 45%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 28,
    mass: 0.35,
  });

  const scaleX = useTransform(
    smoothProgress,
    [0, 0.85],
    prefersReducedMotion ? [1, 1] : [0.18, 1]
  );
  const opacity = useTransform(
    smoothProgress,
    [0, 0.7],
    prefersReducedMotion ? [1, 1] : [0.28, 1]
  );

  const beamClass =
    variant === 'gold'
      ? 'w-full h-full bg-linear-to-r from-transparent via-[#F3D98B]/75 to-transparent shadow-[0_0_16px_rgba(243,217,139,0.45)]'
      : 'w-full h-full bg-linear-to-r from-transparent via-[#38BDF8]/80 to-transparent shadow-[0_0_16px_rgba(56,189,248,0.55)]';

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute ${
        position === 'top' ? 'top-0' : 'bottom-0'
      } inset-x-0 h-[1.5px] z-20 ${className}`}
    >
      <div className="divider-hairline absolute inset-x-0 top-1/2 -translate-y-1/2" />
      <motion.div
        style={{ scaleX, opacity }}
        className="w-full h-full origin-center will-change-transform"
      >
        <div className={beamClass} />
      </motion.div>
    </div>
  );
}
