'use client';

import { PackageOpen } from 'lucide-react';
import { useTranslations } from 'next-intl';

export function TemplateEmptyState() {
  const t = useTranslations('templates');
  return (
    <div
      role="status"
      className="mx-auto max-w-md rounded-3xl border border-dashed border-(--color-border) bg-(--color-surface) px-6 py-12 text-center"
    >
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-(--color-surface-subtle) text-(--color-text-secondary)">
        <PackageOpen className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="text-base font-bold text-(--color-text-primary)">{t('emptyTitle')}</h3>
      <p className="mt-1 text-sm text-(--color-text-secondary)">{t('emptyDesc')}</p>
    </div>
  );
}
