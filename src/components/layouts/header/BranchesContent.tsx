'use client';

import { Check, MapPin, Navigation, Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ApiBranch } from '@/lib/types/menuApi';

interface BranchesContentProps {
  branches: ApiBranch[];
  activeBranchId: number | string | null;
  onSelectBranch: (id: number | string) => void;
}

export function BranchesContent({
  branches,
  activeBranchId,
  onSelectBranch,
}: BranchesContentProps) {
  const t = useTranslations();

  return (
    <>
      <p className="text-xs text-(--color-text-muted) mb-3 px-0.5">
        {t('header.selectBranchHint')}
      </p>

      <div className="space-y-2.5 max-h-[50vh] sm:max-h-95 overflow-y-auto overscroll-contain touch-pan-y pe-1">
        {branches.map((b) => {
          const isSelected = String(b.id) === String(activeBranchId);
          const branchLoc = b.address?.formattedAddress || b.location;
          const mapsUrl =
            b.address?.mapsUrl?.trim() ||
            (branchLoc ? `https://maps.google.com/?q=${encodeURIComponent(branchLoc)}` : null);
          const branchPhone = b.phone || b.phoneNumber;

          return (
            <div
              key={b.id}
              className={`w-full flex flex-col text-start p-3.5 rounded-2xl transition-all duration-200 cursor-pointer border ${
                isSelected
                  ? 'bg-(--color-primary)/8 border-(--color-primary) shadow-md ring-1 ring-(--color-primary)/30'
                  : 'bg-(--color-surface-subtle)/50 hover:bg-(--color-surface-subtle) border-(--color-border)/70 hover:border-(--color-primary)/40'
              }`}
              onClick={() => onSelectBranch(b.id)}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4
                      className={`font-bold text-sm leading-snug truncate ${
                        isSelected ? 'text-(--color-primary)' : 'text-(--color-text-primary)'
                      }`}
                    >
                      {b.name}
                    </h4>
                    {b.isMainBranch && (
                      <span className="px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-(--color-primary)/15 text-(--color-primary) border border-(--color-primary)/30 shrink-0">
                        {t('header.mainBranch')}
                      </span>
                    )}
                  </div>
                  {branchLoc && (
                    <p className="text-xs text-(--color-text-secondary) flex items-center gap-1.5 truncate">
                      <MapPin size={12} className="text-(--color-text-muted) shrink-0" />
                      <span className="truncate">{branchLoc}</span>
                    </p>
                  )}
                </div>

                <div className="shrink-0 pt-0.5">
                  <div
                    className={`h-5 w-5 rounded-full flex items-center justify-center border transition-all ${
                      isSelected
                        ? 'bg-(--color-primary) border-(--color-primary) text-(--color-on-primary) shadow-sm'
                        : 'border-(--color-border-strong) bg-(--color-surface)'
                    }`}
                  >
                    {isSelected && <Check size={12} strokeWidth={3} />}
                  </div>
                </div>
              </div>

              {(mapsUrl || (typeof branchPhone === 'string' && branchPhone.trim())) && (
                <div className="flex items-center gap-2 mt-2.5 pt-2 border-t border-(--color-border)/40">
                  {mapsUrl && (
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-(--color-surface) hover:bg-(--color-primary)/10 text-(--color-primary) border border-(--color-border)/80 transition-colors cursor-pointer"
                    >
                      <Navigation size={11} />
                      <span>{t('header.directionsAndMap')}</span>
                    </a>
                  )}
                  {typeof branchPhone === 'string' && branchPhone.trim() && (
                    <a
                      href={`tel:${branchPhone.trim()}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-(--color-surface) hover:bg-(--color-primary)/10 text-(--color-primary) border border-(--color-border)/80 transition-colors cursor-pointer"
                      dir="ltr"
                    >
                      <Phone size={11} />
                      <span>{branchPhone.trim()}</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
