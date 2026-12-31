'use client';

import { memo, useEffect, useRef } from 'react';
import Image from 'next/image';
import { LayoutGrid } from 'lucide-react';

interface Category {
  id: string;
  label: string;
  image: string;
}

interface CategoriesProps {
  categories: Category[];
  activeCategory: string;
  onSelectCategory: (id: string) => void;
}

function Categories({
  categories,
  activeCategory,
  onSelectCategory,
}: CategoriesProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const activeEl = container.querySelector<HTMLElement>('[data-active="true"]');
    if (!activeEl) return;
    const targetLeft =
      activeEl.offsetLeft - container.clientWidth / 2 + activeEl.clientWidth / 2;
    container.scrollTo({ left: targetLeft, behavior: 'smooth' });
  }, [activeCategory]);

  return (
    <div className="relative w-full">
      {/* w-fit max-w-full mx-auto centers short lists WITHOUT clipping start edge on overflow */}
      <div
        ref={scrollRef}
        className="
          mx-auto flex w-fit max-w-full flex-nowrap gap-3.5 sm:gap-5
          overflow-x-auto overscroll-x-contain
          pt-2 pb-1 px-2 sm:px-3
          scrollbar-hide no-scrollbar
          snap-x snap-mandatory
        "
        style={{
          touchAction: 'pan-x pan-y',
          scrollSnapType: 'x mandatory',
          scrollPaddingInline: '0.75rem',
        }}
      >
        {categories.map((category) => {
          const isActive = category.id === activeCategory;
          const imageSrc = category.image || '';

          return (
            <button
              key={category.id}
              type="button"
              data-active={isActive ? 'true' : undefined}
              onClick={() => onSelectCategory(category.id)}
              className="
                group flex flex-col items-center gap-1.5
                snap-center shrink-0 min-w-14
                transition-transform duration-200 ease-out
                cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded-2xl px-1
                active:scale-95
                pt-1 pb-1
              "
              aria-pressed={isActive}
            >
              <div
                className={`
                  relative
                  w-12 h-12
                  sm:w-14 sm:h-14
                  md:w-16 md:h-16
                  rounded-full
                  transition-transform duration-300 ease-out
                  ${isActive ? 'scale-108' : 'group-hover:scale-105'}
                `}
              >
                {isActive && (
                  <div
                    className="absolute -inset-0.75 rounded-full pointer-events-none"
                    style={{
                      background: 'var(--gradient-primary)',
                      padding: '2.5px',
                      mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                      maskComposite: 'exclude',
                      WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                      WebkitMaskComposite: 'xor',
                    }}
                  />
                )}

                {isActive && (
                  <div
                    className="absolute inset-0 rounded-full pointer-events-none"
                    style={{
                      boxShadow: 'var(--shadow-glow)',
                      opacity: '0.8',
                    }}
                  />
                )}

                <div className="relative w-full h-full rounded-full overflow-hidden">
                  {imageSrc ? (
                    <Image
                      src={imageSrc}
                      alt={category.label}
                      fill
                      sizes="(max-width: 640px) 48px, (max-width: 768px) 56px, 64px"
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                      loading={isActive ? 'eager' : 'lazy'}
                      fetchPriority={isActive ? 'high' : undefined}
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className={`absolute inset-0 rounded-full flex items-center justify-center transition-all duration-500 group-hover:scale-110 ${
                        isActive
                          ? 'bg-(--color-primary) text-(--color-on-primary) shadow-sm'
                          : 'bg-(--color-primary)/10 text-(--color-primary)'
                      }`}
                    >
                      <LayoutGrid className="w-5 h-5 sm:w-6 sm:h-6 transition-transform group-hover:scale-110" />
                    </div>
                  )}
                </div>
              </div>

              <span
                className={`
                  text-xs sm:text-sm leading-tight
                  max-w-20 truncate text-center
                  ${
                    isActive
                      ? 'font-bold text-(--color-primary)'
                      : 'font-semibold text-(--color-text-secondary) group-hover:text-(--color-text-primary)'
                  }
                `}
              >
                {category.label}
              </span>

              {isActive && (
                <div
                  className="w-1.5 h-1.5 rounded-full -mt-0.5 animate-scale-in"
                  style={{ background: 'var(--gradient-primary)' }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default memo(Categories);
