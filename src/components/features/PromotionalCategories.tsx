'use client';

import { memo } from 'react';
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
  return (
    <div className="relative w-full">
      {/* Centering wrapper */}
      <div className="flex justify-center">
        {/* Scrollable container */}
        <div
          className="
            flex flex-nowrap gap-4 sm:gap-6 md:gap-7
            overflow-x-auto
            justify-start
            pt-3
            pb-1
            px-2 sm:px-3
            max-w-full
            scrollbar-hide
            snap-x snap-mandatory
          "
          style={{
            flex: '0 0 auto',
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
                onClick={() => onSelectCategory(category.id)}
                className="
                  group flex flex-col items-center gap-1.5
                  snap-center shrink-0
                  transition-transform duration-200 ease-out
                  cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) rounded-2xl px-1
                  active:scale-95
                  pt-1.5 pb-1
                "
                aria-pressed={isActive}
              >
                {/* Circular avatar with gradient ring */}
                <div
                  className={`
                    relative
                    w-12 h-12
                    sm:w-14 sm:h-14
                    md:w-16 md:h-16
                    lg:w-20 lg:h-20
                    rounded-full
                    transition-transform duration-300 ease-out
                    ${
                      isActive
                        ? 'scale-110'
                        : 'group-hover:scale-105'
                    }
                  `}
                >
                  {/* Gradient ring for active */}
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

                  {/* Glow shadow for active */}
                  {isActive && (
                    <div
                      className="absolute inset-0 rounded-full pointer-events-none"
                      style={{
                        boxShadow: 'var(--shadow-glow)',
                        scale: '100%',
                        opacity: '0.8',
                      }}
                    />
                  )}

                  {/* Inner image container (overflow-hidden to guarantee perfect circular clipping) */}
                  <div className="relative w-full h-full rounded-full overflow-hidden">
                    {imageSrc ? (
                      <Image
                        src={imageSrc}
                        alt={category.label}
                        fill
                        sizes="(max-width: 640px) 48px, (max-width: 768px) 56px, (max-width: 1024px) 64px, 80px"
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                        priority={isActive}
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className={`absolute inset-0 rounded-full flex items-center justify-center transition-all duration-500 group-hover:scale-110 ${
                          isActive
                            ? 'bg-(--color-primary) text-white shadow-sm'
                            : 'bg-(--color-primary)/10 text-(--color-primary)'
                        }`}
                      >
                        <LayoutGrid className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 transition-transform group-hover:scale-110" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Label with high-contrast semantic active color */}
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

                {/* Active indicator dot */}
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
    </div>
  );
}

export default memo(Categories);