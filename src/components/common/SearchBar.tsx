'use client';

import { memo } from 'react';
import { Search } from 'lucide-react';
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
          {/* Gradient glow ring (behind) */}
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
            {/* Search Icon */}
            <div className="absolute inset-s-1 top-1 bottom-1 flex items-center ps-4 pointer-events-none">
              <Search
                className="w-5 h-5 text-(--color-primary)
                  transition-transform duration-200
                  group-focus-within:scale-110"
              />
            </div>

            {/* Input */}
            <input
              type="text"
              placeholder={t('search.placeholder')}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="w-full ps-12 pe-4 py-3.5 bg-transparent rounded-full
                focus:outline-none
                text-base text-(--color-text-primary)
                placeholder:text-(--color-text-muted)"
            />
          </div>
        </form>
      </div>
    </div>
  );
}

export default memo(SearchBar);