import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getMessages } from 'next-intl/server';
import { NextIntlClientProvider } from 'next-intl';
import { Providers } from '@/components/providers';
import { FaviconController } from '@/components/common/FaviconController';
import { DocumentLocaleSync } from '@/components/common/DocumentLocaleSync';
import { i18n } from '@/config/i18n';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://menu.mot7km.store';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'MOT7KM — Digital Menus',
    template: '%s | MOT7KM',
  },
  description: 'Discover digital restaurant menus with MOT7KM.',
  icons: [{ url: '/default-icon.png', rel: 'icon' }],
};

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export async function generateStaticParams() {
  return i18n.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!i18n.locales.includes(locale as (typeof i18n.locales)[number])) {
    notFound();
  }

  const messages = await getMessages({ locale });

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <DocumentLocaleSync locale={locale} />
      <Providers>
        <FaviconController />
        {children}
      </Providers>
    </NextIntlClientProvider>
  );
}
