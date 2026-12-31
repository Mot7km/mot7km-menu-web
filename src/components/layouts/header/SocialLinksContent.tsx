'use client';

import type { ComponentType, CSSProperties } from 'react';
import { Check, Copy, ExternalLink, Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { SOCIAL_CONFIG } from '@/components/icons';

export interface SocialChannelItem {
  id: string;
  name: string;
  url: string;
  icon: ComponentType<{ size?: number; className?: string; color?: string; style?: CSSProperties }>;
  badgeText: string;
}

function getSocialBrandStyle(id: string) {
  const config = SOCIAL_CONFIG[id];
  const isDarkMonochrome = id === 'tiktok' || id === 'twitter' || id === 'x';
  const isSnapchat = id === 'snapchat';
  const brandColor = isSnapchat ? '#D97706' : config?.brandColor || 'var(--color-primary)';

  return {
    iconColor: isDarkMonochrome ? 'currentColor' : brandColor,
    iconBg: isDarkMonochrome
      ? 'bg-(--color-surface) border-(--color-border) text-(--color-text-primary)'
      : undefined,
    style: !isDarkMonochrome
      ? {
          backgroundColor: isSnapchat ? 'rgba(245, 158, 11, 0.12)' : `${brandColor}18`,
          borderColor: isSnapchat ? 'rgba(245, 158, 11, 0.35)' : `${brandColor}38`,
          color: brandColor,
        }
      : undefined,
  };
}

interface SocialLinksContentProps {
  phone: string;
  copiedLink: boolean;
  onCopyLink: () => void;
  socialList: SocialChannelItem[];
}

export function SocialLinksContent({
  phone,
  copiedLink,
  onCopyLink,
  socialList,
}: SocialLinksContentProps) {
  const t = useTranslations();

  return (
    <>
      {phone && (
        <a
          href={`tel:${phone.trim()}`}
          className="mb-3.5 flex items-center justify-between p-2.5 px-3 rounded-2xl bg-(--color-surface-subtle)/70 hover:bg-(--color-surface-subtle) border border-(--color-border)/80 hover:border-(--color-primary)/40 transition-all shadow-sm group cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-(--color-primary)/15 text-(--color-primary) flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Phone size={14} />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-medium text-(--color-text-muted) block">
                {t('header.directPhoneCall')}
              </span>
              <span dir="ltr" className="font-mono text-xs font-bold text-(--color-text-primary) block truncate">
                {phone.trim()}
              </span>
            </div>
          </div>
          <span className="text-[11px] px-2.5 py-1 rounded-lg bg-(--color-primary)/15 hover:bg-(--color-primary)/25 text-(--color-primary) font-bold border border-(--color-primary)/30 shrink-0 transition-colors">
            {t('header.callNow')}
          </span>
        </a>
      )}

      <div className="mb-3.5">
        <div className="text-[11px] font-bold text-(--color-text-secondary) mb-1.5 flex items-center justify-between px-0.5">
          <span>{t('header.digitalMenuLink')}</span>
          {copiedLink && (
            <span className="text-[10px] font-bold text-(--color-primary) flex items-center gap-1 animate-pulse">
              <Check size={11} />
              {t('header.copiedToClipboard')}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 p-1 rounded-xl bg-(--color-surface-subtle)/70 border border-(--color-border)/80 focus-within:border-(--color-primary)/60 focus-within:ring-2 focus-within:ring-(--color-primary)/15 transition-all">
          <input
            type="text"
            readOnly
            value={typeof window !== 'undefined' ? window.location.href : ''}
            className="flex-1 bg-transparent px-2.5 py-1 text-base sm:text-xs text-(--color-text-secondary) select-all focus:outline-none"
          />
          <button
            type="button"
            onClick={onCopyLink}
            className="px-3 py-1 rounded-lg bg-(--color-primary) hover:bg-(--color-primary-dark) active:scale-95 text-(--color-on-primary) font-bold text-xs flex items-center gap-1.5 transition-all shadow-sm cursor-pointer shrink-0"
          >
            {copiedLink ? <Check size={12} /> : <Copy size={12} />}
            <span>{copiedLink ? t('header.copied') : t('header.copy')}</span>
          </button>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="text-[10px] font-bold uppercase tracking-wider text-(--color-text-muted) px-0.5">
          {t('header.socialChannelsList')}
        </div>

        {socialList.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {socialList.map((item) => {
              const IconComponent = item.icon;
              const brandStyle = getSocialBrandStyle(item.id);
              return (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-2.5 rounded-2xl border border-(--color-border)/80 bg-(--color-surface-subtle)/60 hover:bg-(--color-surface) hover:border-(--color-primary)/50 transition-all duration-200 group cursor-pointer shadow-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 shadow-sm border ${brandStyle.iconBg || ''}`}
                      style={brandStyle.style}
                    >
                      <IconComponent size={15} color={brandStyle.iconColor} />
                    </div>
                    <div className="min-w-0">
                      <span className="font-bold text-xs text-(--color-text-primary) group-hover:text-(--color-primary) block truncate transition-colors">
                        {item.name}
                      </span>
                      <span className="text-[10px] text-(--color-text-muted) block truncate">
                        {item.badgeText}
                      </span>
                    </div>
                  </div>
                  <ExternalLink size={12} className="text-(--color-text-muted) group-hover:text-(--color-primary) transition-colors shrink-0 ms-1" />
                </a>
              );
            })}
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-(--color-surface-subtle) border border-(--color-border)/60 text-center text-xs text-(--color-text-muted)">
            {t('header.shareHint')}
          </div>
        )}
      </div>
    </>
  );
}
