// src/lib/analytics.ts
'use client';

export type MenuEventType =
  | 'menu_scan'
  | 'table_scan'
  | 'product_view'
  | 'whatsapp_order_click'
  | 'review_google_click';

export interface MenuEventPayload {
  eventType: MenuEventType;
  businessName?: string;
  branchId?: string | number | null;
  tableNumber?: string | null;
  productId?: string | number | null;
  orderTotal?: number;
  orderType?: string;
  rating?: number;
  clickedGoogleLink?: boolean;
  [key: string]: unknown;
}

function isPreviewTenant(
  tenantId?: string | number | null,
  businessName?: string | null
): boolean {
  if (typeof tenantId === 'string' && tenantId.startsWith('__preview__')) {
    return true;
  }
  if (typeof businessName === 'string' && businessName.startsWith('__preview__')) {
    return true;
  }
  return false;
}

/**
 * Sends a fire-and-forget menu analytics event via POST /api/public/menu/{tenantId}/events.
 * Uses keepalive: true so events survive navigation (e.g. redirecting to WhatsApp or Google Maps).
 */
export function trackMenuEvent(
  tenantId: string | number | null | undefined,
  payload: MenuEventPayload
): void {
  if (typeof window === 'undefined' || !tenantId) return;
  if (isPreviewTenant(tenantId, payload.businessName)) return;

  const url = `/api/public/menu/${encodeURIComponent(String(tenantId))}/events`;
  try {
    void fetch(url, {
      method: 'POST',
      keepalive: true,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...payload,
        timestamp: new Date().toISOString(),
      }),
    }).catch(() => {
      // Telemetry failures must never disrupt the customer experience
    });
  } catch {
    // Ignore sync errors
  }
}

/**
 * Tracks a menu_scan or table_scan event at most once per browser session per store & table.
 */
export function trackSessionMenuScan(
  tenantId: string | number | null | undefined,
  businessName: string,
  tableNumber?: string | null,
  branchId?: string | number | null
): void {
  if (typeof window === 'undefined' || !tenantId) return;
  if (isPreviewTenant(tenantId, businessName)) return;

  const eventType: MenuEventType = tableNumber ? 'table_scan' : 'menu_scan';
  const sessionKey = `mot7km_scan_${String(tenantId)}_${eventType}_${tableNumber || ''}`;

  try {
    if (window.sessionStorage.getItem(sessionKey)) {
      return;
    }
    window.sessionStorage.setItem(sessionKey, '1');
  } catch {
    // Proceed even if sessionStorage is unavailable (e.g. strict private browsing)
  }

  trackMenuEvent(tenantId, {
    eventType,
    businessName,
    tableNumber: tableNumber || undefined,
    branchId: branchId ?? undefined,
  });
}

/**
 * Sends a referral click event via POST /api/public/referrals/click with keepalive: true.
 */
export function trackReferralClick(payload: {
  tenantId?: string | number | null;
  businessName?: string;
  slug?: string;
  mode?: string;
  referralUrl?: string;
}): void {
  if (typeof window === 'undefined') return;
  if (isPreviewTenant(payload.tenantId, payload.businessName)) return;

  try {
    void fetch('/api/public/referrals/click', {
      method: 'POST',
      keepalive: true,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tenantId: payload.tenantId ?? undefined,
        businessName: payload.businessName || undefined,
        slug: payload.slug || payload.businessName || undefined,
        mode: payload.mode || undefined,
        source: 'qr_footer',
        referralUrl: payload.referralUrl || undefined,
        pageUrl: window.location.href,
        timestamp: new Date().toISOString(),
      }),
    }).catch(() => {
      // Non-blocking
    });
  } catch {
    // Non-blocking
  }
}

export interface FeedbackPayload {
  rating: number;
  comment: string;
  customerName?: string;
  customerPhone?: string;
  branchId?: string | number | null;
  tableNumber?: string | null;
  clickedGoogleLink?: boolean;
}

/**
 * Submits direct customer feedback to POST /api/public/menu/{tenantId}/feedback.
 */
export async function submitMenuFeedback(
  tenantId: string | number,
  payload: FeedbackPayload
): Promise<boolean> {
  if (isPreviewTenant(tenantId)) return true;
  const url = `/api/public/menu/${encodeURIComponent(String(tenantId))}/feedback`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...payload,
        createdAt: new Date().toISOString(),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
