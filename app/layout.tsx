import {
  Alexandria,
  IBM_Plex_Sans_Arabic,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
  Roboto,
  Cairo,
} from 'next/font/google';
import './globals.css';
import { getLocale } from 'next-intl/server';

const roboto = Roboto({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-roboto',
});

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  display: 'swap',
  variable: '--font-cairo',
});

// Mot7km Obsidian Landing 4-font stack (scoped to .mot7km-obsidian; tenant menus keep Cairo/Roboto)
const alexandria = Alexandria({
  subsets: ['arabic', 'latin'],
  weight: ['600', '700', '800'],
  display: 'swap',
  variable: '--font-alexandria',
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-ibm-arabic',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-jakarta',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  display: 'swap',
  variable: '--font-jetbrains',
});

/**
 * Single root layout defining <html> and <body> once for the entire app.
 * Tenant QR menus continue using Cairo/Roboto with Light/Dark theme tokens;
 * Landing pages opt into Dark Obsidian Luxury via `.mot7km-obsidian`.
 */
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let locale = 'ar';
  try {
    locale = await getLocale();
  } catch {
    locale = 'ar';
  }
  const isRTL = locale === 'ar';

  return (
    <html
      lang={locale}
      dir={isRTL ? 'rtl' : 'ltr'}
      className={`min-h-full antialiased ${roboto.variable} ${cairo.variable} ${alexandria.variable} ${ibmPlexArabic.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://mjrnltqsxgqyhfjqbain.supabase.co" crossOrigin="" />
        <link rel="dns-prefetch" href="https://mjrnltqsxgqyhfjqbain.supabase.co" />
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
      </head>
      <body
        className="flex min-h-dvh flex-col bg-(--color-background) text-(--color-text-primary)"
        style={{ fontFamily: isRTL ? 'var(--font-arabic)' : 'var(--font-english)' }}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
