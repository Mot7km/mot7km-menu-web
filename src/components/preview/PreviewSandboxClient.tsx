'use client';

import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLocale } from 'next-intl';
import { StoreProvider } from '@/context/InitialStoreContext';
import { MenuPage } from '@/components/layouts/MenuPage';
import { applyThemePalette } from '@/config/theme';
import { useTheme } from '@/hooks/useTheme';
import { isValidTemplateId } from '@/templates/registry';
import {
  buildPreviewStoreData,
  getDefaultPreviewPayload,
  isValidVenueType,
  sanitizeDataImageUrl,
  sanitizeHexColor,
  type LivePreviewColorMode,
  type LivePreviewPayload,
} from '@/data/previewPresets';

const ALLOWED_ORIGINS = new Set<string>([
  'https://mot7km.store',
  'https://www.mot7km.store',
  'https://menu.mot7km.store',
]);

function isAllowedOrigin(origin: string): boolean {
  if (!origin) return false;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  if (typeof window !== 'undefined' && origin === window.location.origin) {
    return true;
  }
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    return true;
  }
  return false;
}

function mergeIncomingPayload(
  prev: LivePreviewPayload,
  raw: Partial<LivePreviewPayload>
): LivePreviewPayload {
  const nextVenue = isValidVenueType(raw.venueType) ? raw.venueType : prev.venueType;
  const nextTemplate = isValidTemplateId(raw.templateId)
    ? raw.templateId
    : prev.templateId;
  const nextMode: LivePreviewColorMode =
    raw.colorMode === 'light' || raw.colorMode === 'dark'
      ? raw.colorMode
      : prev.colorMode;

  const nextPlanMode =
    raw.planPreviewMode === 'auto' ||
    raw.planPreviewMode === 'free' ||
    raw.planPreviewMode === 'starter' ||
    raw.planPreviewMode === 'pro_brand'
      ? raw.planPreviewMode
      : prev.planPreviewMode;

  return {
    venueType: nextVenue,
    templateId: nextTemplate,
    brandName:
      typeof raw.brandName === 'string'
        ? raw.brandName.slice(0, 60)
        : prev.brandName,
    slogan:
      typeof raw.slogan === 'string' ? raw.slogan.slice(0, 120) : prev.slogan,
    logoDataUrl:
      raw.logoDataUrl === null
        ? null
        : raw.logoDataUrl !== undefined
          ? sanitizeDataImageUrl(raw.logoDataUrl)
          : prev.logoDataUrl,
    coverDataUrl:
      raw.coverDataUrl === null
        ? null
        : raw.coverDataUrl !== undefined
          ? sanitizeDataImageUrl(raw.coverDataUrl)
          : prev.coverDataUrl,
    colors: {
      primary: sanitizeHexColor(raw.colors?.primary, prev.colors.primary),
      secondary: sanitizeHexColor(raw.colors?.secondary, prev.colors.secondary),
      accent: sanitizeHexColor(raw.colors?.accent, prev.colors.accent),
    },
    colorMode: nextMode,
    planPreviewMode: nextPlanMode,
    whatsappNumber:
      typeof raw.whatsappNumber === 'string'
        ? raw.whatsappNumber.slice(0, 20)
        : prev.whatsappNumber,
    customItems: Array.isArray(raw.customItems)
      ? raw.customItems.slice(0, 10)
      : prev.customItems,
  };
}

export function PreviewSandboxClient() {
  const locale = useLocale() === 'en' ? 'en' : 'ar';
  const searchParams = useSearchParams();
  const { setTheme } = useTheme();

  const initialPayload = useMemo<LivePreviewPayload>(() => {
    const venueParam = searchParams.get('venue');
    const tplParam = searchParams.get('tpl');
    const modeParam = searchParams.get('mode');
    const nameParam = searchParams.get('name');
    const sloganParam = searchParams.get('slogan');
    const primaryParam = searchParams.get('primary');
    const secondaryParam = searchParams.get('secondary');
    const accentParam = searchParams.get('accent');

    const venue = isValidVenueType(venueParam) ? venueParam : 'cafe';
    const base = getDefaultPreviewPayload(
      venue,
      isValidTemplateId(tplParam) ? tplParam : undefined
    );

    return {
      ...base,
      brandName: nameParam ? nameParam.slice(0, 60) : base.brandName,
      slogan: sloganParam ? sloganParam.slice(0, 120) : base.slogan,
      colorMode: modeParam === 'light' || modeParam === 'dark' ? modeParam : base.colorMode,
      colors: {
        primary: sanitizeHexColor(primaryParam, base.colors.primary),
        secondary: sanitizeHexColor(secondaryParam, base.colors.secondary),
        accent: sanitizeHexColor(accentParam, base.colors.accent),
      },
    };
  }, [searchParams]);

  const [payload, setPayload] = useState<LivePreviewPayload>(initialPayload);

  // Apply palette & theme mode before paint so client updates never flash default colors
  useLayoutEffect(() => {
    applyThemePalette(payload.colors);
  }, [payload.colors]);

  // Sync theme mode (light/dark) with next-themes cleanly
  useEffect(() => {
    setTheme(payload.colorMode);
  }, [payload.colorMode, setTheme]);

  // Listen to live postMessage updates from mot7km.store/demo
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleMessage = (event: MessageEvent) => {
      if (!isAllowedOrigin(event.origin)) return;
      const data = event.data;
      if (!data || typeof data !== 'object') return;

      if (data.type === 'MOT7KM_PREVIEW_UPDATE' && data.payload) {
        setPayload((prev) =>
          mergeIncomingPayload(prev, data.payload as Partial<LivePreviewPayload>)
        );
      }
    };

    window.addEventListener('message', handleMessage);

    // Notify parent frame that the live menu engine is mounted and ready
    if (window.parent && window.parent !== window) {
      try {
        window.parent.postMessage(
          { type: 'MOT7KM_PREVIEW_READY', version: 1, locale },
          '*'
        );
      } catch {
        // Ignore cross-origin handshake errors
      }
    }

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [locale]);

  const storeData = useMemo(
    () => buildPreviewStoreData(payload, locale),
    [payload, locale]
  );

  return (
    <StoreProvider data={storeData}>
      <MenuPage key={payload.venueType} previewMode />
    </StoreProvider>
  );
}
