'use client';

import { ThemeProvider } from 'next-themes';
import { usePathname } from 'next/navigation';
import { ReactNode, useEffect } from 'react';
import { applyThemePalette, resetThemePalette, THEME_STORAGE_KEY } from '@/config/theme';
import { LocaleTransitionProvider } from '@/context/LocaleTransitionContext';
import { extractBusinessNameFromPath } from '@/hooks/useLocale';
import { StoreProvider as ReduxStoreProvider } from '@/store/StoreProvider';

interface ProvidersProps {
  children: ReactNode;
}

function ThemePaletteInitializer() {
  const pathname = usePathname();

  useEffect(() => {
    const businessName = extractBusinessNameFromPath(pathname);
    const isPreviewRoute = /(?:^|\/)preview(?:\/|$)/i.test(pathname);
    if (!businessName && !isPreviewRoute) {
      // Clear any tenant theme overrides when navigating back to landing/static routes
      resetThemePalette();
      return;
    }

    // Only initialize defaults if no SSR tenant theme stylesheet is already active
    if (!document.getElementById('tenant-theme-tokens')) {
      applyThemePalette();
    }
  }, [pathname]);

  return null;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <ReduxStoreProvider>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
        storageKey={THEME_STORAGE_KEY}
      >
        <ThemePaletteInitializer />
        <LocaleTransitionProvider>
          {children}
        </LocaleTransitionProvider>
      </ThemeProvider>
    </ReduxStoreProvider>
  );
}
