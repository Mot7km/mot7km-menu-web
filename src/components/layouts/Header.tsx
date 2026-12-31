'use client';

import { useState, useEffect, memo, useRef, useMemo } from 'react';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';
import {
  UtensilsCrossed,
  Clock,
  ChevronDown,
  Store,
  AtSign,
  Star,
} from 'lucide-react';
import { useStore, parseWorkingHours } from '@/store/storeHooks';
import { useIsMounted } from '@/hooks/useClientSnapshot';
import { isStoreOpen, type WorkingHours } from '@/data/storeInfo';
import { SettingsMenu } from '@/components/common/SettingsMenu';
import {
  InstagramIcon,
  FacebookIcon,
  TikTokIcon,
  WhatsAppIcon,
  TwitterIcon,
  SnapchatIcon,
  formatSocialUrl,
} from '@/components/icons';
import { ResponsivePopoverModal } from './header/ResponsivePopoverModal';
import { OperatingHoursContent, getLocalizedDayName } from './header/OperatingHoursContent';
import { BranchesContent } from './header/BranchesContent';
import { SocialLinksContent, type SocialChannelItem } from './header/SocialLinksContent';

export const Header = memo(function Header() {
  const t = useTranslations();
  const locale = useLocale();
  const isRTL = locale === 'ar';
  const {
    storeInfo,
    header,
    identity,
    displayBusinessName,
    branches,
    activeBranchId,
    setActiveBranchId,
    currentBranch,
  } = useStore();

  const [showHoursPopup, setShowHoursPopup] = useState(false);
  const [showBranchesPopup, setShowBranchesPopup] = useState(false);
  const [showSocialPopup, setShowSocialPopup] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const mounted = useIsMounted();

  const hoursRef = useRef<HTMLDivElement>(null);
  const branchesRef = useRef<HTMLDivElement>(null);
  const socialRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (!target) return;
      if (target.closest('[role="dialog"]')) return;
      if (window.innerWidth < 640) return;

      if (hoursRef.current && !hoursRef.current.contains(target)) {
        setShowHoursPopup(false);
      }
      if (branchesRef.current && !branchesRef.current.contains(target)) {
        setShowBranchesPopup(false);
      }
      if (socialRef.current && !socialRef.current.contains(target)) {
        setShowSocialPopup(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowHoursPopup(false);
        setShowBranchesPopup(false);
        setShowSocialPopup(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const isAnyPopupOpen = showHoursPopup || showBranchesPopup || showSocialPopup;
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (isAnyPopupOpen && window.innerWidth < 640) {
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
    }
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [isAnyPopupOpen]);

  const activeSchedule: WorkingHours[] = useMemo(() => {
    if (currentBranch?.workingHours) {
      const parsedBranchHours = parseWorkingHours(currentBranch.workingHours);
      if (parsedBranchHours.length > 0) return parsedBranchHours;
    }
    if (storeInfo?.workingHours && storeInfo.workingHours.length > 0) {
      return storeInfo.workingHours;
    }
    return parseWorkingHours(header?.workingHours, header?.openClosedTimes);
  }, [currentBranch, storeInfo, header]);

  const fullWeeklySchedule = useMemo(() => {
    const map = new Map<number, WorkingHours>();
    for (const item of activeSchedule) {
      map.set(item.day, item);
    }
    return [0, 1, 2, 3, 4, 5, 6].map((dayIndex) => {
      const existing = map.get(dayIndex);
      return (
        existing || {
          day: dayIndex,
          open: '',
          close: '',
          isClosed: true,
          dayName: getLocalizedDayName(dayIndex, locale),
        }
      );
    });
  }, [activeSchedule, locale]);

  const todayIndex = new Date().getDay();
  const todaySchedule = useMemo(() => {
    return activeSchedule.find((h) => h.day === todayIndex) || null;
  }, [activeSchedule, todayIndex]);

  const isTemporarilyClosed = Boolean(
    currentBranch?.workingHours?.isTemporarilyClosed ??
    header?.isTemporarilyClosed ??
    storeInfo?.isTemporarilyClosed
  );

  const isOpenNow = useMemo(() => {
    if (isTemporarilyClosed) return false;
    if (currentBranch?.workingHours?.isCurrentlyOpen !== undefined) {
      return Boolean(currentBranch.workingHours.isCurrentlyOpen);
    }
    if (header?.isCurrentlyOpen !== undefined) {
      return Boolean(header.isCurrentlyOpen);
    }
    if (storeInfo?.isCurrentlyOpen !== undefined) {
      return Boolean(storeInfo.isCurrentlyOpen);
    }
    if (activeSchedule.length > 0) {
      return isStoreOpen({ workingHours: activeSchedule } as unknown as Parameters<typeof isStoreOpen>[0]);
    }
    return true;
  }, [isTemporarilyClosed, currentBranch, header, storeInfo, activeSchedule]);

  const storeStatusInfo = useMemo(() => {
    if (isTemporarilyClosed) {
      return {
        label: t('storeInfo.temporarilyClosed'),
        dotColor: 'bg-amber-400',
        headerTriggerClass: 'bg-amber-500/25 hover:bg-amber-500/35 text-amber-100 border-amber-400/50',
        popupBadgeClass: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35',
      };
    }

    if (!todaySchedule || todaySchedule.isClosed || !todaySchedule.open || !todaySchedule.close) {
      return isOpenNow
        ? {
            label: t('storeInfo.open'),
            dotColor: 'bg-emerald-400',
            headerTriggerClass: 'bg-emerald-600/35 hover:bg-emerald-600/45 text-white border-emerald-400/55 shadow-sm',
            popupBadgeClass: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/35',
          }
        : {
            label: t('storeInfo.closed'),
            dotColor: 'bg-rose-400',
            headerTriggerClass: 'bg-rose-600/35 hover:bg-rose-600/45 text-white border-rose-400/55 shadow-sm',
            popupBadgeClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35',
          };
    }

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const parseTimeToMinutes = (timeStr: string) => {
      const [h, m] = timeStr.split(':').map(Number);
      return (isNaN(h) ? 0 : h) * 60 + (isNaN(m) ? 0 : m);
    };

    const openMinutes = parseTimeToMinutes(todaySchedule.open);
    const closeMinutes = parseTimeToMinutes(todaySchedule.close);

    if (isOpenNow) {
      const diffToClose = closeMinutes - currentMinutes;
      if (diffToClose > 0 && diffToClose <= 45) {
        return {
          label: t('header.aboutToClose'),
          dotColor: 'bg-amber-400',
          headerTriggerClass: 'bg-amber-500/25 hover:bg-amber-500/35 text-amber-100 border-amber-400/50',
          popupBadgeClass: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35',
        };
      }
      return {
        label: t('storeInfo.open'),
        dotColor: 'bg-emerald-400',
        headerTriggerClass: 'bg-emerald-600/35 hover:bg-emerald-600/45 text-white border-emerald-400/55 shadow-sm',
        popupBadgeClass: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/35',
      };
    }

    const diffToOpen = openMinutes - currentMinutes;
    if (diffToOpen > 0 && diffToOpen <= 45) {
      return {
        label: t('header.aboutToOpen'),
        dotColor: 'bg-sky-400',
        headerTriggerClass: 'bg-sky-600/35 hover:bg-sky-600/45 text-white border-sky-400/55 shadow-sm',
        popupBadgeClass: 'bg-sky-500/15 text-sky-800 dark:text-sky-300 border-sky-500/35',
      };
    }
    return {
      label: t('storeInfo.closed'),
      dotColor: 'bg-rose-400',
      headerTriggerClass: 'bg-rose-600/35 hover:bg-rose-600/45 text-white border-rose-400/55 shadow-sm',
      popupBadgeClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35',
    };
  }, [isTemporarilyClosed, todaySchedule, isOpenNow, t]);

  const socialList = useMemo<SocialChannelItem[]>(() => {
    const rawSocials = header?.socialLinks || header?.socials;
    const list: SocialChannelItem[] = [];

    const wa =
      rawSocials?.whatsapp ||
      (rawSocials as Record<string, string>)?.whatsApp ||
      storeInfo?.socials?.find((s) => s.platform === 'whatsapp')?.url;
    if (wa) {
      list.push({
        id: 'whatsapp',
        name: 'WhatsApp',
        url: formatSocialUrl('whatsapp', wa),
        icon: WhatsAppIcon,
        badgeText: t('header.directChat'),
      });
    }

    const insta = rawSocials?.instagram || storeInfo?.socials?.find((s) => s.platform === 'instagram')?.url;
    if (insta) {
      list.push({
        id: 'instagram',
        name: 'Instagram',
        url: formatSocialUrl('instagram', insta),
        icon: InstagramIcon,
        badgeText: t('header.follow'),
      });
    }

    const tt = rawSocials?.tiktok || storeInfo?.socials?.find((s) => s.platform === 'tiktok')?.url;
    if (tt) {
      list.push({
        id: 'tiktok',
        name: 'TikTok',
        url: formatSocialUrl('tiktok', tt),
        icon: TikTokIcon,
        badgeText: t('header.watch'),
      });
    }

    const fb = rawSocials?.facebook || storeInfo?.socials?.find((s) => s.platform === 'facebook')?.url;
    if (fb) {
      list.push({
        id: 'facebook',
        name: 'Facebook',
        url: formatSocialUrl('facebook', fb),
        icon: FacebookIcon,
        badgeText: t('header.visitPage'),
      });
    }

    const tw = rawSocials?.twitter || rawSocials?.x || storeInfo?.socials?.find((s) => s.platform === 'twitter' || s.platform === 'x')?.url;
    if (tw) {
      list.push({
        id: 'twitter',
        name: 'X (Twitter)',
        url: formatSocialUrl('twitter', tw),
        icon: TwitterIcon,
        badgeText: t('header.follow'),
      });
    }

    const snap = rawSocials?.snapchat || storeInfo?.socials?.find((s) => s.platform === 'snapchat')?.url;
    if (snap) {
      list.push({
        id: 'snapchat',
        name: 'Snapchat',
        url: formatSocialUrl('snapchat', snap),
        icon: SnapchatIcon,
        badgeText: t('header.add'),
      });
    }

    return list;
  }, [header, storeInfo, t]);

  const phone = storeInfo?.phone || header?.phoneNumber || '';
  const brandName =
    displayBusinessName ||
    header?.displayBusinessName ||
    header?.businessName ||
    identity?.businessName ||
    storeInfo?.name ||
    '';

  const slogan =
    header?.slogan ||
    identity?.businessDescription ||
    identity?.slogan ||
    t('header.tagline');

  const logoUrl = header?.logo || header?.logoUrl || identity?.logo;
  const rawBg =
    header?.coverUrl ||
    header?.backGroundImage ||
    (header as Record<string, unknown>)?.backgroundImage ||
    (header as Record<string, unknown>)?.cover;
  const backgroundImage = typeof rawBg === 'string' && rawBg.trim() ? rawBg.trim() : null;
  const notes = currentBranch?.workingHours?.notes || (header?.workingHours as { notes?: string })?.notes;

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      try {
        navigator.clipboard.writeText(window.location.href);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2200);
      } catch {
        // Fallback
      }
    }
  };

  return (
    <header
      className="
        relative isolate z-30 w-full
        flex items-center justify-center
        rounded-b-3xl sm:rounded-b-[2.25rem]
        px-4 sm:px-8 lg:px-10
        pt-4 pb-3.5 sm:pt-6 sm:pb-5
        shadow-[0_14px_36px_-12px_rgba(0,0,0,0.32)]
      "
      style={{
        backgroundColor: 'var(--color-secondary)',
        minHeight: 'clamp(128px, 15.5vw, 188px)',
      }}
    >
      {backgroundImage ? (
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden rounded-b-4xl sm:rounded-b-[2.5rem]">
          <Image
            src={backgroundImage}
            alt=""
            fill
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
            unoptimized={backgroundImage.startsWith('data:')}
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/45 to-black/30" />
          <div className="absolute inset-0 bg-linear-to-r rtl:bg-linear-to-l from-black/80 via-black/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-(--color-secondary)/80 to-transparent" />
        </div>
      ) : (
        <div
          className="absolute inset-0 z-0 pointer-events-none overflow-hidden rounded-b-4xl sm:rounded-b-[2.5rem]"
          style={{
            background:
              'linear-gradient(135deg, var(--color-secondary) 0%, #151b26 55%, var(--color-secondary) 100%)',
          }}
        >
          <div className="absolute -top-20 -inset-e-20 w-80 h-80 rounded-full bg-(--color-accent)/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -inset-s-16 w-80 h-80 rounded-full bg-(--color-primary)/25 blur-3xl pointer-events-none" />
          <div className="absolute inset-0 bg-linear-to-b from-black/15 via-transparent to-black/35 pointer-events-none" />
        </div>
      )}

      <div className="absolute inset-e-4 top-4 z-20 sm:inset-e-6 sm:top-4">
        <SettingsMenu />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto flex items-center">
        <div className="flex items-center gap-4 sm:gap-6 min-w-0 flex-1">
          <div className="flex flex-col items-center shrink-0 gap-2">
            <div
              className="
                flex items-center justify-center
                h-16 w-16 sm:h-20 sm:w-20 lg:h-24 lg:w-24
                rounded-2xl
                border border-white/25
                bg-white/10 dark:bg-black/25 backdrop-blur-2xl
                shadow-[0_10px_28px_rgba(0,0,0,0.3)]
                ring-1 ring-white/15
                transition-all duration-300
                hover:scale-105 hover:border-(--color-primary) hover:shadow-lg
                overflow-hidden relative
              "
            >
              {logoUrl ? (
                <Image
                  src={logoUrl}
                  alt={brandName}
                  width={120}
                  height={120}
                  loading="eager"
                  fetchPriority="high"
                  unoptimized={logoUrl.startsWith('data:')}
                  className="w-full h-full object-cover"
                />
              ) : (
                <UtensilsCrossed
                  strokeWidth={2.2}
                  className="h-8 w-8 sm:h-10 sm:w-10 drop-shadow-lg text-white"
                />
              )}
            </div>

            <div className="relative" ref={hoursRef}>
              <button
                type="button"
                onClick={() => {
                  setShowHoursPopup((prev) => !prev);
                  setShowBranchesPopup(false);
                  setShowSocialPopup(false);
                }}
                className={`focus-ring inline-flex min-h-9 items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold backdrop-blur-xl shadow-md border transition-colors cursor-pointer active:scale-95 group ${storeStatusInfo.headerTriggerClass}`}
                aria-expanded={showHoursPopup}
                aria-haspopup="dialog"
                title={t('header.hoursTooltip')}
              >
                <span className={`h-2 w-2 rounded-full shadow-sm shrink-0 ${storeStatusInfo.dotColor}`} />
                <span className="whitespace-nowrap">{storeStatusInfo.label}</span>
                <Clock size={11} className="opacity-75 group-hover:rotate-12 transition-transform duration-300" />
              </button>

              <ResponsivePopoverModal
                isOpen={showHoursPopup}
                mounted={mounted}
                isRTL={isRTL}
                onClose={() => setShowHoursPopup(false)}
                closeLabel={t('header.close')}
                title={t('header.operatingHours')}
                subtitle={currentBranch?.name || brandName}
                icon={<Clock size={17} />}
                headerRight={
                  <div className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1.5 ${storeStatusInfo.popupBadgeClass}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${storeStatusInfo.dotColor}`} />
                    <span>{storeStatusInfo.label}</span>
                  </div>
                }
              >
                <OperatingHoursContent
                  locale={locale}
                  todayIndex={todayIndex}
                  todaySchedule={todaySchedule}
                  activeSchedule={activeSchedule}
                  fullWeeklySchedule={fullWeeklySchedule}
                  isTemporarilyClosed={isTemporarilyClosed}
                  notes={notes}
                />
              </ResponsivePopoverModal>
            </div>
          </div>

          <div className="flex flex-col justify-center min-w-0 flex-1">
            <div>
              <h1
                className="
                text-2xl xs:text-3xl sm:text-4xl lg:text-5xl
                font-black tracking-tight leading-tight
                text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]
                truncate max-w-55 xs:max-w-xs sm:max-w-md lg:max-w-xl
              "
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {brandName}
              </h1>

              {slogan && (
                <p className="text-xs sm:text-sm font-semibold text-white/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.7)] mt-0.5 truncate">
                  {slogan}
                </p>
              )}
            </div>

            <div className="my-2 h-0.5 max-w-xs sm:max-w-xs rounded-full bg-linear-to-r rtl:bg-linear-to-l from-(--color-primary) via-(--color-primary)/40 to-transparent shadow-sm opacity-90" />

            <div className="flex flex-wrap items-center gap-2 text-xs">
              {branches.length > 0 && (
                <div className="relative shrink-0" ref={branchesRef}>
                  <button
                    type="button"
                    onClick={() => {
                      setShowBranchesPopup((prev) => !prev);
                      setShowHoursPopup(false);
                      setShowSocialPopup(false);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl backdrop-blur-xl border font-bold transition-all duration-200 cursor-pointer shadow-sm active:scale-95 group ${
                      showBranchesPopup
                        ? 'bg-white/20 text-white border-(--color-primary) ring-2 ring-(--color-primary)/40 shadow-md'
                        : 'bg-white/10 hover:bg-white/15 text-white/95 border-white/20 hover:border-white/35'
                    }`}
                    aria-expanded={showBranchesPopup}
                    aria-haspopup="dialog"
                    aria-label={t('storeInfo.selectBranch')}
                  >
                    <Store size={14} className="text-(--color-primary) group-hover:scale-110 transition-transform shrink-0" />
                    <span className="truncate max-w-32.5 xs:max-w-[180px] sm:max-w-65 md:max-w-[320px]">
                      {currentBranch?.name || t('header.branches')}
                    </span>
                    {branches.length > 1 && (
                      <span className="ms-1 px-1.5 py-0.5 rounded-md text-[10px] font-black bg-(--color-primary) text-(--color-on-primary) shrink-0 shadow-sm">
                        {branches.length}
                      </span>
                    )}
                    <ChevronDown
                      size={12}
                      className={`opacity-80 transition-transform duration-200 shrink-0 ${
                        showBranchesPopup ? 'rotate-180' : 'group-hover:translate-y-0.5'
                      }`}
                    />
                  </button>

                  <ResponsivePopoverModal
                    isOpen={showBranchesPopup}
                    mounted={mounted}
                    isRTL={isRTL}
                    onClose={() => setShowBranchesPopup(false)}
                    closeLabel={t('header.close')}
                    title={t('header.branchesTitle')}
                    subtitle={`${branches.length} ${
                      branches.length === 1
                        ? t('header.availableBranchSingle')
                        : t('header.availableBranchPlural')
                    }`}
                    icon={<Store size={17} />}
                    desktopWidthClass="sm:w-112.5 md:w-122.5"
                  >
                    <BranchesContent
                      branches={branches}
                      activeBranchId={activeBranchId}
                      onSelectBranch={(id) => {
                        setActiveBranchId(id);
                        setShowBranchesPopup(false);
                      }}
                    />
                  </ResponsivePopoverModal>
                </div>
              )}

              <div className="relative shrink-0" ref={socialRef}>
                <button
                  type="button"
                  onClick={() => {
                    setShowSocialPopup((prev) => !prev);
                    setShowHoursPopup(false);
                    setShowBranchesPopup(false);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl backdrop-blur-xl border font-bold transition-all duration-200 cursor-pointer shadow-sm active:scale-95 group ${
                    showSocialPopup
                      ? 'bg-white/20 text-white border-(--color-primary) ring-2 ring-(--color-primary)/40 shadow-md'
                      : 'bg-white/10 hover:bg-white/15 text-white/95 border-white/20 hover:border-white/35'
                  }`}
                  aria-expanded={showSocialPopup}
                  aria-haspopup="dialog"
                  aria-label={t('header.socialChannels')}
                  title={t('header.socialChannels')}
                >
                  <AtSign size={13} className="text-(--color-primary) group-hover:scale-110 transition-transform shrink-0" />
                  <span className="hidden xs:inline text-xs">{t('header.socials')}</span>
                </button>

                <ResponsivePopoverModal
                  isOpen={showSocialPopup}
                  mounted={mounted}
                  isRTL={isRTL}
                  onClose={() => setShowSocialPopup(false)}
                  closeLabel={t('header.close')}
                  title={t('header.socialChannels')}
                  subtitle={brandName}
                  icon={<AtSign size={17} />}
                  desktopWidthClass="w-92.5 md:w-100"
                >
                  <SocialLinksContent
                    phone={phone}
                    copiedLink={copiedLink}
                    onCopyLink={handleCopyLink}
                    socialList={socialList}
                  />
                </ResponsivePopoverModal>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    window.dispatchEvent(new CustomEvent('mot7km:open-review-boost'));
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl backdrop-blur-xl border font-bold transition-all duration-200 cursor-pointer shadow-sm active:scale-95 bg-white/10 hover:bg-white/20 text-white/95 border-white/20 hover:border-amber-300/60 group"
                aria-label={isRTL ? 'قيّم تجربتك' : 'Rate your experience'}
                title={isRTL ? 'قيّم تجربتك' : 'Rate your experience'}
              >
                <Star size={13} className="text-amber-300 fill-amber-300 group-hover:scale-110 transition-transform shrink-0" />
                <span className="text-xs">{isRTL ? 'قيّم تجربتك' : 'Rate Us'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
});
