'use client';

import { Header } from '@/components/layouts/Header';
import { Footer } from '@/components/layouts/Footer';
import { ViralPromoBanner } from '@/components/layouts/ViralPromoBanner';
import { useStore } from '@/store/storeHooks';
import { useCartSummary } from '@/store/hooks';

interface PageShellProps {
  children: React.ReactNode;
  showHeader?: boolean;
  showFooter?: boolean;
}

export function PageShell({ children, showHeader = false, showFooter = false }: PageShellProps) {
  const { brandingFooter, whatsappOrderingEnabled } = useStore();
  const { itemCount } = useCartSummary();

  const hasPromoBanner = brandingFooter?.mode === 'promo_banner';
  const hasCartBar = whatsappOrderingEnabled && itemCount > 0;

  let bottomPaddingClass = '';
  if (hasPromoBanner && hasCartBar) {
    bottomPaddingClass = 'pb-31';
  } else if (hasCartBar) {
    bottomPaddingClass = 'pb-21';
  } else if (hasPromoBanner) {
    bottomPaddingClass = 'pb-13.5';
  }

  return (
    <div className={`flex flex-1 flex-col ${bottomPaddingClass}`}>
      {showHeader ? <Header /> : null}
      <main className="flex flex-1 flex-col">{children}</main>
      {showFooter ? <Footer /> : null}
      {hasPromoBanner ? <ViralPromoBanner /> : null}
    </div>
  );
}
