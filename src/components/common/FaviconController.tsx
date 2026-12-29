'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { extractBusinessNameFromPath } from '@/hooks/useLocale';

const DEFAULT_ICON = '/default-icon.png';

function setFavicon(href: string) {
  if (typeof document === 'undefined') return;
  for (const rel of ['icon', 'apple-touch-icon']) {
    let link = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
    if (!link) {
      link = document.createElement('link');
      link.rel = rel;
      document.head.appendChild(link);
    }
    if (link.href !== href) {
      link.href = href;
    }
  }
}

/**
 * Single owner of the dynamic favicon:
 * - Base URL, root locale route, and reserved static pages show the default icon.
 * - /{locale}/{businessName} and all of its nested pages show that
 *   business's logo (served via /api/tenant-icon), reverting on leave.
 */
export function FaviconController() {
  const pathname = usePathname();

  useEffect(() => {
    const businessName = extractBusinessNameFromPath(pathname);
    const href = businessName
      ? `/api/tenant-icon?businessName=${encodeURIComponent(businessName)}`
      : DEFAULT_ICON;
    setFavicon(new URL(href, window.location.origin).href);
  }, [pathname]);

  return null;
}
