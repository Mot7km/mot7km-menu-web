'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { resetThemePalette } from '@/config/theme';
import { LandingNavbar } from './LandingNavbar';
import { LandingFooter } from './LandingFooter';
import { ReferralTracker } from './ReferralTracker';

interface LegalPageShellProps {
  title: string;
  subtitle: string;
  lastUpdated: string;
  children: React.ReactNode;
}

export function LegalPageShell({
  title,
  subtitle,
  lastUpdated,
  children,
}: LegalPageShellProps) {
  const locale = useLocale();
  const isRTL = locale === 'ar';
  const BackIcon = isRTL ? ArrowRight : ArrowLeft;

  useEffect(() => {
    resetThemePalette();
  }, []);

  return (
    <div className="flex min-h-dvh flex-col bg-(--lp-bg) text-(--lp-ink)">
      <ReferralTracker />
      <LandingNavbar />

      <main id="main-content" className="flex-1 pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <Link
            href={`/${locale}`}
            className="focus-ring inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-bold text-(--lp-accent) hover:underline mb-6"
          >
            <BackIcon size={16} />
            <span>{isRTL ? 'العودة إلى الرئيسية' : 'Back to Home'}</span>
          </Link>

          <header className="mb-8 pb-6 border-b border-(--lp-border)">
            <h1 className="text-balance text-3xl sm:text-4xl font-extrabold text-(--lp-ink) tracking-tight">
              {title}
            </h1>
            <p className="mt-2.5 text-pretty text-sm sm:text-base text-(--lp-ink-secondary) leading-relaxed">
              {subtitle}
            </p>
            <p className="mt-3 text-xs font-semibold text-(--lp-ink-muted)">
              {isRTL ? `آخر تحديث: ${lastUpdated}` : `Last updated: ${lastUpdated}`}
            </p>
          </header>

          <article className="space-y-8 text-sm sm:text-base leading-relaxed text-(--lp-ink-secondary)">
            {children}
          </article>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
