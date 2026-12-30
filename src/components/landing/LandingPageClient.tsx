'use client';

import { useCallback, useEffect } from 'react';
import { resetThemePalette } from '@/config/theme';
import {
  LandingNavbar,
  LANDING_NAV_OFFSET,
  LandingHero,
  LandingProductStage,
  LandingFeatures,
  LandingFeaturedMenus,
  LandingPricing,
  LandingFaq,
  LandingFooter,
} from '@/components/landing';
import { LandingFinalCta } from '@/components/landing/LandingFinalCta';
import { ReferralTracker } from '@/components/landing/ReferralTracker';
import Mot7kmBackground from '@/components/landing/ui/Mot7kmBackground';
import ScrollProgressBar from '@/components/landing/ui/ScrollProgressBar';

export function LandingPageClient() {
  useEffect(() => {
    resetThemePalette();
  }, []);

  const handleScrollTo = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const offsetPosition =
      el.getBoundingClientRect().top + window.scrollY - LANDING_NAV_OFFSET;
    window.scrollTo({
      top: offsetPosition,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  }, []);

  return (
    <div className="mot7km-obsidian relative flex min-h-dvh flex-col bg-transparent! text-(--text-primary)">
      <Mot7kmBackground mode="fixed" />
      <ScrollProgressBar />
      <ReferralTracker />

      <LandingNavbar onScrollTo={handleScrollTo} />

      <main id="main-content" className="flex-1">
        <LandingHero
          onExploreClick={() => handleScrollTo('clients')}
          onPlansClick={() => handleScrollTo('plans')}
        />

        <LandingProductStage />

        <LandingFeatures />

        <LandingFeaturedMenus />

        <LandingPricing />

        <LandingFaq />

        <LandingFinalCta />
      </main>

      <LandingFooter onScrollTo={handleScrollTo} />
    </div>
  );
}
