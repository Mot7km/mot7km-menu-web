import './globals.css';
import { getLocale } from 'next-intl/server';
import { Roboto, Cairo } from 'next/font/google';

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

/**
 * Single root layout defining <html> and <body> once for the entire app.
 * Uses variable Cairo and Roboto faces so all typographic weights render natively
 * without faux-bold synthesis, and resolves the active locale for SSR lang/dir.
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
      className={`min-h-full antialiased ${roboto.variable} ${cairo.variable}`}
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
