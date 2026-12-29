'use client';

import { AlertCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { WorkingHours } from '@/data/storeInfo';

export function formatTimeLocalized(time24?: string | null, locale = 'en'): string {
  if (!time24 || typeof time24 !== 'string') return '';
  const parts = time24.split(':').map(Number);
  if (parts.length < 2 || isNaN(parts[0]) || isNaN(parts[1])) return time24;
  const [h, m] = parts;
  const date = new Date();
  date.setHours(h, m, 0, 0);

  const options: Intl.DateTimeFormatOptions = {
    hour: 'numeric',
    minute: '2-digit',
    hour12: locale !== 'ar',
  };
  try {
    return new Intl.DateTimeFormat(locale, options).format(date);
  } catch {
    return time24;
  }
}

export function getLocalizedDayName(dayIndex: number, locale = 'en'): string {
  const date = new Date(Date.UTC(2023, 0, 1 + dayIndex, 12, 0, 0));
  try {
    return new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(date);
  } catch {
    const enDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return enDays[dayIndex] ?? `Day ${dayIndex}`;
  }
}

interface OperatingHoursContentProps {
  locale: string;
  todayIndex: number;
  todaySchedule: WorkingHours | null;
  activeSchedule: WorkingHours[];
  fullWeeklySchedule: WorkingHours[];
  isTemporarilyClosed: boolean;
  notes?: string;
}

export function OperatingHoursContent({
  locale,
  todayIndex,
  todaySchedule,
  activeSchedule,
  fullWeeklySchedule,
  isTemporarilyClosed,
  notes,
}: OperatingHoursContentProps) {
  const t = useTranslations();

  return (
    <>
      {isTemporarilyClosed && (
        <div className="mb-3.5 p-3 rounded-2xl bg-amber-500/15 border border-amber-500/35 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-200">
          <AlertCircle size={16} className="shrink-0 mt-0.5 text-amber-500" />
          <div>
            <p className="font-bold text-xs">{t('storeInfo.temporarilyClosed')}</p>
            {notes && (
              <p className="text-[11px] text-amber-700 dark:text-amber-300 mt-0.5 leading-relaxed">
                {notes}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="mb-3.5 p-3.5 rounded-2xl bg-(--color-surface-subtle)/70 border border-(--color-border)/80 flex items-center justify-between">
        <div>
          <span className="text-[11px] font-medium text-(--color-text-muted) block">
            {t('header.todaySchedule')} • {getLocalizedDayName(todayIndex, locale)}
          </span>
          <span className="font-mono text-sm sm:text-base font-bold text-(--color-text-primary) tracking-tight block mt-0.5">
            {todaySchedule && !todaySchedule.isClosed && todaySchedule.open && todaySchedule.close
              ? `${formatTimeLocalized(todaySchedule.open, locale)} – ${formatTimeLocalized(todaySchedule.close, locale)}`
              : t('header.closedToday')}
          </span>
        </div>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-(--color-primary) text-(--color-on-primary) shadow-sm">
          {t('header.today')}
        </span>
      </div>

      <div>
        <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-(--color-border)/40 text-[11px] font-semibold text-(--color-text-muted)">
          <span>{t('header.weeklySchedule')}</span>
          <span className="font-normal">{t('header.localTime')}</span>
        </div>

        {activeSchedule.length > 0 ? (
          <div className="space-y-1 max-h-56 overflow-y-auto overscroll-contain touch-pan-y pe-1 text-xs">
            {fullWeeklySchedule.map((item) => {
              const isToday = item.day === todayIndex;
              const dayLabel = getLocalizedDayName(item.day, locale);
              const isClosedDay = item.isClosed || (!item.open && !item.close);

              return (
                <div
                  key={item.day}
                  className={`flex items-center justify-between py-2 px-3 rounded-xl transition-colors ${
                    isToday
                      ? 'bg-(--color-primary)/10 text-(--color-text-primary) font-bold border-s-2 border-(--color-primary)'
                      : 'text-(--color-text-secondary) hover:text-(--color-text-primary) hover:bg-(--color-surface-subtle)/60'
                  }`}
                >
                  <span
                    className={`capitalize truncate text-xs ${
                      isToday ? 'font-bold text-(--color-primary)' : 'font-medium'
                    }`}
                  >
                    {dayLabel}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs tabular-nums">
                      {isClosedDay
                        ? t('storeInfo.closed')
                        : `${formatTimeLocalized(item.open, locale)} – ${formatTimeLocalized(item.close, locale)}`}
                    </span>
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        isClosedDay ? 'bg-rose-500' : 'bg-emerald-400'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-(--color-text-muted) py-3 text-center">
            {todaySchedule && todaySchedule.open && todaySchedule.close
              ? `${t('header.today')}: ${formatTimeLocalized(todaySchedule.open, locale)} – ${formatTimeLocalized(todaySchedule.close, locale)}`
              : t('header.hoursNotAvailable')}
          </p>
        )}
      </div>

      {notes && !isTemporarilyClosed && (
        <div className="mt-3 pt-2.5 border-t border-(--color-border)/60 text-xs text-(--color-text-secondary) leading-relaxed bg-(--color-surface-subtle)/60 p-2.5 rounded-xl">
          <span className="font-bold text-(--color-text-primary)">{t('header.importantNotes')}</span>
          {notes}
        </div>
      )}
    </>
  );
}
