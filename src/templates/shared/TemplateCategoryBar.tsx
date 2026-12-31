'use client';

import { useEffect, useRef } from 'react';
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
  const scrollRef = useRef<HTMLDivElement>(null);

  // Horizontally center the active pill inside the bar WITHOUT calling scrollIntoView
  // (scrollIntoView inside an iframe scrolls the parent window!)
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const activeEl = container.querySelector<HTMLElement>('[data-active="true"]');
    if (!activeEl) return;
    const targetLeft =
      activeEl.offsetLeft - container.clientWidth / 2 + activeEl.clientWidth / 2;
    container.scrollTo({ left: targetLeft, behavior: 'smooth' });
  }, [activeCategory]);

  if (!categories.length) return null;

  if (variant === 'underline') {
    return (
      <div
        ref={scrollRef}
        className="flex items-center gap-5 overflow-x-auto overscroll-x-contain no-scrollbar border-b border-(--color-border) px-1"
      >
        {categories.map((cat) => {
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              data-active={active ? 'true' : undefined}
              aria-pressed={active}
              onClick={() => onSelectCategory(cat.id)}
              className={`shrink-0 whitespace-nowrap border-b-2 min-h-11 px-1 py-2.5 text-sm font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded-t-md ${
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
    <div
      ref={scrollRef}
      className="flex items-center gap-2 overflow-x-auto overscroll-x-contain no-scrollbar py-1"
    >
      {categories.map((cat) => {
        const active = activeCategory === cat.id;
        return (
          <button
            key={cat.id}
            type="button"
            data-active={active ? 'true' : undefined}
            aria-pressed={active}
            onClick={() => onSelectCategory(cat.id)}
            className={`shrink-0 whitespace-nowrap rounded-full px-4 min-h-11 text-xs sm:text-sm font-bold border transition-all duration-200 cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) ${
              active
                ? 'bg-(--color-primary) text-(--color-on-primary) border-transparent shadow-xs'
                : 'bg-(--color-surface) text-(--color-text-secondary) border-(--color-border) hover:border-(--color-primary)/60 hover:text-(--color-text-primary)'
            }`}
          >
            {cat.label}
          </button>
        );
      })}
    </div>
  );
}
