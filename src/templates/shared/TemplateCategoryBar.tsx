'use client';

import type { TemplateCategoryItem } from '@/templates/types';

interface TemplateCategoryBarProps {
  categories: TemplateCategoryItem[];
  activeCategory: string;
  onSelectCategory: (id: string) => void;
  variant?: 'pills' | 'underline';
}

export function TemplateCategoryBar({
  categories,
  activeCategory,
  onSelectCategory,
  variant = 'pills',
}: TemplateCategoryBarProps) {
  if (!categories.length) return null;

  if (variant === 'underline') {
    return (
      <div className="flex items-center gap-5 overflow-x-auto no-scrollbar border-b border-(--color-border) px-1">
        {categories.map((cat) => {
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectCategory(cat.id)}
              className={`shrink-0 whitespace-nowrap border-b-2 py-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded-t-md ${
                active
                  ? 'border-(--color-primary) text-(--color-primary)'
                  : 'border-transparent text-(--color-text-secondary) hover:text-(--color-text-primary)'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
      {categories.map((cat) => {
        const active = activeCategory === cat.id;
        return (
          <button
            key={cat.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelectCategory(cat.id)}
            className={`shrink-0 whitespace-nowrap rounded-full px-4 min-h-10 text-sm font-semibold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) ${
              active
                ? 'bg-(--color-primary) text-(--color-on-primary) border-transparent'
                : 'bg-(--color-surface) text-(--color-text-secondary) border-(--color-border) hover:border-(--color-primary) hover:text-(--color-text-primary)'
            }`}
          >
            {cat.label}
          </button>
        );
      })}
    </div>
  );
}
