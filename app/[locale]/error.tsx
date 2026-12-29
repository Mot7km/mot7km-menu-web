'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const locale = useLocale();
  const isRTL = locale === 'ar';

  useEffect(() => {
    console.error('[LocaleError]', error);
  }, [error]);

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-(--color-border) bg-(--color-surface) p-8 text-center shadow-lg">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500">
          <AlertTriangle size={28} />
        </div>
        <h1 className="text-xl font-bold text-(--color-text-primary)">
          {isRTL ? 'حدث خطأ غير متوقع' : 'Something went wrong'}
        </h1>
        <p className="mt-2 text-sm text-(--color-text-secondary)">
          {isRTL
            ? 'تعذر تحميل هذه الصفحة حالياً. يمكنك المحاولة مرة أخرى أو العودة للرئيسية.'
            : 'We could not load this page right now. You can try again or return home.'}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-full bg-(--color-primary) px-5 py-2.5 text-sm font-bold text-(--color-on-primary) shadow-sm hover:bg-(--color-primary-dark) cursor-pointer"
          >
            <RotateCcw size={16} />
            <span>{isRTL ? 'إعادة المحاولة' : 'Try again'}</span>
          </button>
          <Link
            href={`/${locale}`}
            className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-full border border-(--color-border) bg-(--color-surface-subtle) px-5 py-2.5 text-sm font-bold text-(--color-text-primary) hover:border-(--color-primary)"
          >
            <Home size={16} />
            <span>{isRTL ? 'الرئيسية' : 'Home'}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
