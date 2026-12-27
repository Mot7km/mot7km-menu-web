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
    ? 'مُتحكّم (MOT7KM) — نظام المنيو الرقمي الذكي للمطاعم والكافيهات'
    : 'MOT7KM — Smart QR Digital Menus for Restaurants & Cafes';
  const description = isAr
    ? 'اعمل منيو مطعمك أو مقهاك مجاناً خلال دقائق مع طلبات واتساب، عروض Happy Hour، ومضاعفة تقييمات Google Maps.'
    : 'Launch your digital restaurant menu in minutes with WhatsApp ordering, Happy Hour sliders, and Google Maps review boost.';
  const canonical = `${landingUrl}/${locale}`;

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical,
      languages: {
        ar: `${landingUrl}/ar`,
        en: `${landingUrl}/en`,
      },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'MOT7KM',
      locale: isAr ? 'ar_EG' : 'en_US',
      type: 'website',
      images: [{ url: '/assets/logo/mot7km_logo%20(2).png', alt: 'MOT7KM' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/assets/logo/mot7km_logo%20(2).png'],
    },
  };
}

export default function Home() {
  return <LandingPageClient />;
}
