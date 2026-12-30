'use client';

import { useCallback, useEffect, useState } from 'react';
import { resetThemePalette } from '@/config/theme';
import type { BillingCycle, PlanId } from '@/data/pricing';
import {
  LandingNavbar,
  LANDING_NAV_OFFSET,
  LandingHero,
  LandingProductStage,
  LandingTemplates,
  LandingFeatures,
  LandingFeaturedMenus,
  LandingPricing,
  LandingFaq,
  LandingFooter,
} from '@/components/landing';
import { ReferralTracker } from '@/components/landing/ReferralTracker';
import { LandingRegisterModal } from '@/components/landing/LandingRegisterModal';
import Mot7kmBackground from '@/components/landing/ui/Mot7kmBackground';
import ScrollProgressBar from '@/components/landing/ui/ScrollProgressBar';
import { useUrlHash } from '@/hooks/useClientSnapshot';

export function LandingPageClient() {
  const [registerOpen, setRegisterOpen] = useState(false);
  const [demoHashDismissed, setDemoHashDismissed] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanId>('pro_brand');
  const [selectedBilling, setSelectedBilling] = useState<BillingCycle>('monthly');
  const urlHash = useUrlHash();

  useEffect(() => {
    resetThemePalette();
  }, []);

  const isModalOpen = registerOpen || (urlHash === '#demo' && !demoHashDismissed);

  const handleCloseModal = useCallback(() => {
    setRegisterOpen(false);
    setDemoHashDismissed(true);
  }, []);

  const handleScrollTo = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const offsetPosition = el.getBoundingClientRect().top + window.scrollY - LANDING_NAV_OFFSET;
    window.scrollTo({
      top: offsetPosition,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  }, []);

  const handleOpenRegister = useCallback(
    (planId: PlanId = 'free', cycle: BillingCycle = 'monthly') => {
      setSelectedPlan(planId);
      setSelectedBilling(cycle);
      setRegisterOpen(true);
    },
    []
  );

  return (
    <div className="mot7km-obsidian relative flex min-h-dvh flex-col bg-transparent! text-(--text-primary)">
      <Mot7kmBackground mode="fixed" />
      <ScrollProgressBar />
      <ReferralTracker />

      <LandingNavbar
        onScrollTo={handleScrollTo}
        onRequestDemo={() => handleOpenRegister('free', 'monthly')}
      />

      <main id="main-content" className="flex-1">
        <LandingHero
          onExploreClick={() => handleScrollTo('clients')}
          onPlansClick={() => handleScrollTo('plans')}
          onStartFreeClick={() => handleOpenRegister('free', 'monthly')}
        />

        <LandingProductStage />

        <LandingTemplates
          onStartFreeClick={() => handleOpenRegister('free', 'monthly')}
          onPlansClick={() => handleScrollTo('plans')}
        />

        <LandingFeatures />

        <LandingFeaturedMenus />

        <LandingPricing onSelectPlan={handleOpenRegister} />

        <LandingFaq onStartFreeClick={() => handleOpenRegister('free', 'monthly')} />
      </main>

      <LandingFooter
        onScrollTo={handleScrollTo}
        onRequestDemo={() => handleOpenRegister('free', 'monthly')}
      />

      {isModalOpen && (
        <LandingRegisterModal
          key={`${selectedPlan}-${selectedBilling}`}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          initialPlan={selectedPlan}
          initialBilling={selectedBilling}
        />
      )}
    </div>
  );
}
