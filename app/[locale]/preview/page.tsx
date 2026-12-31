import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PreviewSandboxClient } from '@/components/preview/PreviewSandboxClient';
import { Loader } from '@/components/ui/Loader';
import { generateThemeCssString, THEME_STORAGE_KEY } from '@/config/theme';
import {
  getDefaultPreviewPayload,
  isValidVenueType,
  sanitizeHexColor,
} from '@/data/previewPresets';
import { isValidTemplateId } from '@/templates/registry';

export const metadata: Metadata = {
  title: 'Live Menu Preview | Mot7km',
  description: 'Interactive Mot7km QR menu sandbox preview.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

function firstParam(val: string | string[] | undefined): string | null {
  if (Array.isArray(val)) return val[0] ?? null;
  return val ?? null;
}

interface LivePreviewPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function LivePreviewPage({ searchParams }: LivePreviewPageProps) {
  const params = await searchParams;
  const venueParam = firstParam(params.venue);
  const tplParam = firstParam(params.tpl);
  const modeParam = firstParam(params.mode);
  const primaryParam = firstParam(params.primary);
  const secondaryParam = firstParam(params.secondary);
  const accentParam = firstParam(params.accent);

  const venue = isValidVenueType(venueParam) ? venueParam : 'cafe';
  const base = getDefaultPreviewPayload(
    venue,
    isValidTemplateId(tplParam) ? tplParam : undefined
  );
  const colorMode =
    modeParam === 'light' || modeParam === 'dark' ? modeParam : base.colorMode;
  const colors = {
    primary: sanitizeHexColor(primaryParam, base.colors.primary),
    secondary: sanitizeHexColor(secondaryParam, base.colors.secondary),
    accent: sanitizeHexColor(accentParam, base.colors.accent),
  };

  const ssrThemeCss = generateThemeCssString(colors);
  const isDark = colorMode === 'dark';
  const modeInitScript = `(function(){try{var d=document.documentElement;d.classList.toggle('dark',${isDark});d.classList.toggle('light',${!isDark});d.style.colorScheme=${JSON.stringify(colorMode)};localStorage.setItem(${JSON.stringify(THEME_STORAGE_KEY)},${JSON.stringify(colorMode)});}catch(e){}})();`;

  return (
    <>
      <style
        id="tenant-theme-tokens"
        dangerouslySetInnerHTML={{ __html: ssrThemeCss }}
      />
      <script dangerouslySetInnerHTML={{ __html: modeInitScript }} />
      <Suspense
        fallback={
          <div className="min-h-dvh w-full bg-(--color-background)">
            <Loader fullScreen size="lg" variant="page" text="" />
          </div>
        }
      >
        <PreviewSandboxClient />
      </Suspense>
    </>
  );
}
