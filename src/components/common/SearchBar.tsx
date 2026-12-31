'use client';

import { memo } from 'react';
import { Search, X } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

function SearchBar({ value, onChange }: SearchBarProps) {
  const t = useTranslations();
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <div className="w-full py-1">
      <div className="mx-auto max-w-4xl">
        <form onSubmit={handleSubmit} className="relative group">
          <div
            className="absolute -inset-px rounded-full opacity-0
              group-focus-within:opacity-100
              transition-opacity duration-500 pointer-events-none"
            style={{ background: 'var(--gradient-primary)', padding: '1px' }}
          >
            <div className="w-full h-full rounded-full bg-(--color-surface)" />
          </div>

          <div
            className="relative rounded-full bg-(--color-surface-subtle) border border-(--color-border) overflow-hidden
              transition-shadow duration-300
              group-focus-within:border-(--color-primary) group-focus-within:shadow-(--shadow-card)"
          >
            <div className="absolute inset-s-1 top-1 bottom-1 flex items-center ps-3.5 pointer-events-none">
              <Search
                className="w-4.5 h-4.5 text-(--color-primary)
                  transition-transform duration-200
                  group-focus-within:scale-110"
              />
            </div>

            <input
              type="search"
              placeholder={t('search.placeholder')}
              aria-label={t('search.placeholder')}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="w-full min-h-11 ps-11 pe-11 py-2.5 bg-transparent rounded-full
                focus:outline-none
                text-base sm:text-sm text-(--color-text-primary)
                placeholder:text-(--color-text-muted)"
            />

            {value && (
              <button
                type="button"
                aria-label={t('templates.clearSearch')}
                onClick={() => onChange('')}
                className="absolute inset-e-1 top-1/2 -translate-y-1/2 flex min-h-10 min-w-10 items-center justify-center rounded-full text-(--color-text-secondary) hover:bg-(--color-surface) hover:text-(--color-text-primary) cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default memo(SearchBar);
