'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Search, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { TemplateCategoryItem } from '@/templates/types';
import { TemplateCategoryBar } from './TemplateCategoryBar';

interface TemplateStickyControlsProps {
  categories: TemplateCategoryItem[];
  activeCategory: string;
  onSelectCategory: (id: string) => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  variant?: 'pills' | 'underline';
  defaultSearchOpen?: boolean;
  trailingSlot?: ReactNode;
  bottomSlot?: ReactNode;
}

export function TemplateStickyControls({
  categories,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  variant = 'pills',
  defaultSearchOpen = false,
  trailingSlot,
  bottomSlot,
}: TemplateStickyControlsProps) {
  const t = useTranslations();
  const [searchOpen, setSearchOpen] = useState(
    () => defaultSearchOpen || Boolean(searchQuery.trim())
  );
  const inputRef = useRef<HTMLInputElement>(null);

  const isExpanded = defaultSearchOpen || searchOpen || Boolean(searchQuery);

  useEffect(() => {
    if (searchOpen && !defaultSearchOpen) {
      inputRef.current?.focus();
    }
  }, [searchOpen, defaultSearchOpen]);

  return (
    <div className="sticky top-0 z-20 -mx-4 px-4 sm:-mx-6 sm:px-6 py-2 bg-(--color-background)/94 backdrop-blur-xl border-b border-(--color-border)/70 space-y-2">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          {categories.length > 0 ? (
            <TemplateCategoryBar
              categories={categories}
              activeCategory={activeCategory}
              onSelectCategory={onSelectCategory}
              variant={variant}
            />
          ) : null}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {trailingSlot}

          {!defaultSearchOpen && (
            <button
              type="button"
              aria-label={t('templates.searchToggle')}
              aria-expanded={isExpanded}
              onClick={() => {
                if (isExpanded && searchQuery) {
                  onSearchChange('');
                }
                setSearchOpen((prev) => !prev);
              }}
              className={`flex min-h-11 min-w-11 items-center justify-center rounded-full border transition-colors cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) ${
                isExpanded
                  ? 'border-(--color-primary) bg-(--color-primary-50) text-(--color-primary)'
                  : 'border-(--color-border) bg-(--color-surface) text-(--color-text-secondary) hover:border-(--color-primary)/60 hover:text-(--color-text-primary)'
              }`}
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {isExpanded && (
        <div className="relative">
          <Search
            className="pointer-events-none absolute inset-s-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-(--color-text-muted)"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t('templates.searchCompact')}
            aria-label={t('templates.searchCompact')}
            className="w-full min-h-11 rounded-xl border border-(--color-border) bg-(--color-surface) py-2 ps-10 pe-11 text-base sm:text-sm text-(--color-text-primary) placeholder:text-(--color-text-muted) focus:border-(--color-primary) focus:outline-none focus:ring-2 focus:ring-(--color-primary)/25"
          />
          {(searchQuery || !defaultSearchOpen) && (
            <button
              type="button"
              aria-label={t('templates.clearSearch')}
              onClick={() => {
                onSearchChange('');
                if (!defaultSearchOpen) setSearchOpen(false);
              }}
              className="absolute inset-e-1 top-1/2 -translate-y-1/2 flex min-h-10 min-w-10 items-center justify-center rounded-lg text-(--color-text-secondary) hover:bg-(--color-surface-subtle) cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {bottomSlot}
    </div>
  );
}
