import type { Metadata } from 'next';
import { LandingPageClient } from '@/components/landing/LandingPageClient';

const landingUrl = process.env.NEXT_PUBLIC_LANDING_URL || 'https://mot7km.store';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';
  const title = isAr
    ? 'متحكم (Mot7km) — منيو QR ذكي للمطاعم والكافيهات في مصر'
    : 'Mot7km — Smart QR Digital Menus for Restaurants & Cafes';
  const description = isAr
    ? 'حوّل منيو مطعمك أو كافيهك الورقي لمنيو QR ذكي بألوان اللوجو بالذكاء الاصطناعي مع تعديل أسعار جماعي وطلبات واتساب بـ 0% عمولة.'
    : 'Convert your paper menu into a logo-matched AI QR menu with bulk pricing, 24h undo, and 0% commission WhatsApp orders.';
  const canonical = landingUrl;
  const ogImageUrl = `${landingUrl}/og/og-home.png`;

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: isAr ? 'متحكم (Mot7km)' : 'Mot7km',
      locale: isAr ? 'ar_EG' : 'en_US',
      alternateLocale: [isAr ? 'en_US' : 'ar_EG'],
      type: 'website',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: isAr
            ? 'متحكم — منيو QR ذكي للمطاعم والكافيهات'
            : 'Mot7km — Smart QR Digital Menus for Restaurants & Cafes',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default function Home() {
  return <LandingPageClient />;
}
