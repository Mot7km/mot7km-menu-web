'use client';

import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ResponsivePopoverModalProps {
  isOpen: boolean;
  mounted: boolean;
  isRTL: boolean;
  onClose: () => void;
  closeLabel: string;
  title: string;
  subtitle?: string;
  icon: ReactNode;
  headerRight?: ReactNode;
  desktopWidthClass?: string;
  children: ReactNode;
}

/**
 * Renders a unified popover/modal that displays as an anchored dropdown on
 * desktop (`sm:`) and as a portaled bottom sheet on mobile (`< sm`).
 */
export function ResponsivePopoverModal({
  isOpen,
  mounted,
  isRTL,
  onClose,
  closeLabel,
  title,
  subtitle,
  icon,
  headerRight,
  desktopWidthClass = 'sm:w-102.5 md:w-110',
  children,
}: ResponsivePopoverModalProps) {
  if (!isOpen) return null;

  const header = (
    <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-(--color-border)/60">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="h-9 w-9 rounded-xl bg-(--color-primary)/15 border border-(--color-primary)/30 flex items-center justify-center text-(--color-primary) shadow-sm shrink-0">
          {icon}
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-bold tracking-tight text-(--color-text-primary)">
            {title}
          </h3>
          {subtitle && (
            <p className="text-[11px] text-(--color-text-secondary) font-medium truncate max-w-50">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {headerRight}
        <button
          type="button"
          onClick={onClose}
          className="focus-ring h-10 w-10 rounded-full bg-(--color-surface-subtle) hover:bg-(--color-surface-elevated) border border-(--color-border)/60 active:scale-95 flex items-center justify-center text-(--color-text-secondary) hover:text-(--color-text-primary) transition-colors cursor-pointer"
          aria-label={closeLabel}
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Dropdown */}
      <div
        className={`
          hidden sm:block absolute top-full mt-2.5 z-50 max-h-145 ${desktopWidthClass} overflow-y-auto overscroll-contain touch-pan-y custom-scrollbar
          rounded-3xl bg-(--color-surface)/95 dark:bg-(--color-surface)/95
          backdrop-blur-2xl border border-(--color-border)/90 dark:border-white/12
          p-5 sm:p-6 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.25),0_0_0_1px_rgba(0,0,0,0.05)]
          dark:shadow-[0_25px_65px_-12px_rgba(0,0,0,0.7),0_0_0_1px_rgba(255,255,255,0.08)]
          text-(--color-text-primary) animate-popup-dropdown
          ${isRTL ? 'right-0 left-auto' : 'left-0 right-auto'}
        `}
        role="dialog"
        aria-modal="true"
      >
        <div
          className="absolute inset-x-0 top-0 h-[2.5px] rounded-t-3xl pointer-events-none"
          style={{ background: 'var(--gradient-primary)' }}
        />
        {header}
        {children}
      </div>

      {/* Mobile Bottom Sheet Portal */}
      {mounted &&
        createPortal(
          <div className="fixed inset-0 z-998 sm:hidden">
            <button
              type="button"
              aria-label={closeLabel}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-popup-backdrop w-full h-full cursor-default border-none outline-none touch-none"
              onClick={onClose}
              onTouchMove={(e) => e.preventDefault()}
            />

            <div
              className="fixed inset-x-0 bottom-0 z-999 max-h-[85dvh] overflow-y-auto overscroll-contain touch-pan-y rounded-t-4xl bg-(--color-surface) dark:bg-(--color-surface) border-t border-(--color-border) dark:border-white/12 p-5 pb-9 shadow-2xl text-(--color-text-primary) animate-popup-sheet custom-scrollbar"
              role="dialog"
              aria-modal="true"
            >
              <div className="w-12 h-1.5 bg-(--color-border-strong) rounded-full mx-auto mb-4 opacity-50" />
              {header}
              {children}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
