'use client';

import { ThemeProvider } from 'next-themes';
import { ReactNode, useEffect } from 'react';
import { applyThemePalette, THEME_STORAGE_KEY } from '@/config/theme';
import { LocaleTransitionProvider } from '@/context/LocaleTransitionContext';
import { StoreProvider as ReduxStoreProvider } from '@/store/StoreProvider';

interface ProvidersProps {
  children: ReactNode;
}

function ThemePaletteInitializer() {
  useEffect(() => {
    // Only initialize defaults if no SSR tenant theme stylesheet is already active
    if (!document.getElementById('tenant-theme-tokens')) {
      applyThemePalette();
    }
  }, []);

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
