'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import {
  Sparkles,
  SlidersHorizontal,
  Palette,
  MessageCircle,
  Star,
  QrCode,
  RotateCcw,
  Check,
  ArrowUpRight,
} from 'lucide-react';
import { MOT7KM_BRAND } from '@/lib/constants';
import LtrNumber from '@/components/landing/ui/LtrNumber';
import SpotlightCard from '@/components/landing/ui/SpotlightCard';
import ScrollHorizonDivider from '@/components/landing/ui/ScrollHorizonDivider';

const FEATURES = [
  {
    num: '01',
    icon: Sparkles,
    badgeAr: 'AI IMPORTER',
    badgeEn: 'AI IMPORTER',
    titleAr: 'استيراد المنيو الورقي في 3 دقايق',
    titleEn: 'AI Menu Importer in 3 Minutes',
    descAr: 'صوّر صفحات المنيو الورقي والذكاء الاصطناعي يستخرج الأقسام والأسعار عربي وإنجليزي تلقائياً.',
    descEn: 'Snap your printed menu and AI extracts categories, sizes, and bilingual prices automatically.',
    variant: 'sky' as const,
  },
  {
    num: '02',
    icon: SlidersHorizontal,
    badgeAr: 'Undo 24h',
    badgeEn: 'UNDO 24H',
    titleAr: 'تعديل أسعار جماعي بضغطة واحدة',
    titleEn: 'One-Click Bulk Price Editor',
    descAr: 'ارفع أو عدّل قسم كامل بنسبة مئوية مع تقريب لأقرب 5 ج.م وتراجع كامل خلال 24 ساعة.',
    descEn: 'Update whole categories by percentage with 5 EGP rounding and a 24-hour full undo safety net.',
    variant: 'default' as const,
  },
  {
    num: '03',
    icon: Palette,
    badgeAr: '10 قوالب',
    badgeEn: '10 TEMPLATES',
    titleAr: 'Branding Studio بألوان اللوجو',
    titleEn: 'Branding Studio & 10 Templates',
    descAr: 'تخصيص تلقائي للمنيو بألوان شعارك مع تباين مريح للعين عبر 10 قوالب احترافية للضيافة.',
    descEn: 'Match your logo palette automatically with accessible contrast across 10 hospitality templates.',
    variant: 'default' as const,
  },
  {
    num: '04',
    icon: MessageCircle,
    badgeAr: '0% عمولة',
    badgeEn: '0% FEES',
    titleAr: 'طلبات واتساب مباشرة بـ 0% عمولة',
    titleEn: 'Zero-Commission WhatsApp Orders',
    descAr: 'استلم طلبات العملاء مرتّبة بكل التفاصيل مباشرةً على واتساب مطعمك واحتفظ بكامل أرباحك.',
    descEn: 'Receive organized orders with modifiers straight on your WhatsApp and keep 100% of sales.',
    variant: 'default' as const,
  },
  {
    num: '05',
    icon: Star,
    badgeAr: 'متوافق 100%',
    badgeEn: 'POLICY SAFE',
    titleAr: 'Google Review Boost شفاف',
    titleEn: 'Compliant Google Review Boost',
    descAr: 'رابط تقييم Google Maps مفتوح لكل عميل بدون أي حجب، مع قناة تواصل داخلية سريعة.',
    descEn: 'Keeps the direct Google Maps review link open for all ratings with optional direct feedback.',
    variant: 'default' as const,
  },
  {
    num: '06',
    icon: QrCode,
    badgeAr: 'جاهز للطباعة',
    badgeEn: 'PRINT READY',
    titleAr: 'QR Standee وعروض مجدولة',
    titleEn: 'QR Standee & Scheduled Promos',
    descAr: 'ملفات QR Standee PDF للطاولات مع جدولة تلقائية لعروض Happy Hour والفطار والسحور.',
    descEn: 'High-res print-ready table QR Standee PDFs plus automated Happy Hour, Iftar & Suhoor promos.',
    variant: 'gold' as const,
  },
] as const;

export function LandingFeatures() {
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const [pct, setPct] = useState<0 | 10 | 15>(15);

  const sampleItems = [
    { ar: 'آيس سبانيش لاتيه', en: 'Iced Spanish Latte', base: 95 },
    { ar: 'سماش تشيز برجر', en: 'Smash Cheese Burger', base: 165 },
  ];

  const calc = (base: number) => Math.round((base * (1 + pct / 100)) / 5) * 5;

  return (
    <section
      id="features"
      dir={isRtl ? 'rtl' : 'ltr'}
      className="relative py-20 sm:py-24 lg:py-28 bg-transparent overflow-x-clip"
    >
      <div className="mx-auto w-full max-w-(--container-max) px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/3.5 border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.10)] backdrop-blur-md mb-4">
              <LtrNumber className="text-[10.5px] font-bold text-(--sky-soft)">02</LtrNumber>
              <span aria-hidden="true" className="w-px h-3 bg-white/14" />
              <Sparkles size={13} className="text-(--mot7km-glow) shrink-0" aria-hidden="true" />
              <span className="eyebrow-latin text-[11px] font-semibold text-(--text-secondary)">
                {isRtl ? 'مميزات متحكم' : 'CORE FEATURES'}
              </span>
            </div>

            <h2
              className={`font-display font-extrabold text-[clamp(1.65rem,3vw,2.55rem)] heading-metallic mb-3 ${
                isRtl ? 'leading-[1.28] tracking-normal' : 'leading-[1.14] tracking-[-0.025em]'
              }`}
            >
              {isRtl ? (
                <>
                  أدوات عملية تزيد أرباح مطعمك{' '}
                  <span className="heading-metallic-muted">وتوفّر وقتك من اليوم الأول.</span>
                </>
              ) : (
                <>
                  Practical tools built to grow margin{' '}
                  <span className="heading-metallic-muted">from day one.</span>
                </>
              )}
            </h2>
          </div>

          <a
            href={`${MOT7KM_BRAND.domain}/features`}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl btn-secondary text-sm font-semibold shrink-0 w-fit"
          >
            <span>{isRtl ? 'شوف كل المميزات بالتفصيل' : 'Explore All Features'}</span>
            <ArrowUpRight size={15} className="text-(--mot7km-glow)" aria-hidden="true" />
          </a>
        </div>

        {/* 6 Crisp Obsidian Glass Cards (3x2 balanced grid) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-6">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            const isGold = feat.variant === 'gold';
            return (
              <SpotlightCard
                key={feat.num}
                variant={feat.variant}
                radiusClass="rounded-[22px]"
                innerRadiusClass="rounded-[20.5px]"
                innerClassName="p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                        isGold
                          ? 'bg-(--founding-gold)/12 border-(--founding-gold)/35 text-(--founding-gold)'
                          : 'bg-(--brand-ocean)/22 border-(--mot7km-glow)/35 text-(--sky-soft)'
                      }`}
                    >
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <div className="flex items-center gap-2">
                      <LtrNumber className="text-[11px] font-bold text-(--text-muted)">
                        {feat.num}
                      </LtrNumber>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/4 border border-white/9 text-[10.5px] font-semibold text-(--text-secondary)">
                        {isRtl ? feat.badgeAr : feat.badgeEn}
                      </span>
                    </div>
                  </div>
                  <h3 className="font-display font-bold text-lg text-white mb-2 leading-snug">
                    {isRtl ? feat.titleAr : feat.titleEn}
                  </h3>
                  <p className="text-sm text-(--text-secondary) leading-[1.68]">
                    {isRtl ? feat.descAr : feat.descEn}
                  </p>
                </div>
              </SpotlightCard>
            );
          })}
        </div>

        {/* Live Mini Interactive Bulk Price Editor Bar */}
        <SpotlightCard
          variant="sky"
          radiusClass="rounded-[22px]"
          innerRadiusClass="rounded-[20.5px]"
          innerClassName="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-white">
              <Check size={15} className="text-(--teal-soft)" />
              {isRtl ? 'جرّب تعديل الأسعار الجماعي الآن:' : 'Try live bulk price update:'}
            </span>
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/4 border border-white/10">
              {([0, 10, 15] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setPct(v)}
                  className={`min-h-[34px] px-3 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                    pct === v
                      ? 'bg-(--brand-ocean)/45 text-white ring-1 ring-inset ring-(--mot7km-glow)/45'
                      : 'text-(--text-muted) hover:text-white'
                  }`}
                >
                  <LtrNumber variant="display">{v === 0 ? '0%' : `+${v}%`}</LtrNumber>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPct(0)}
              disabled={pct === 0}
              className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-(--teal-soft) disabled:opacity-40 cursor-pointer"
            >
              <RotateCcw size={12.5} />
              <span>Undo 24h</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {sampleItems.map((item) => (
              <div
                key={item.en}
                className="px-4 py-2 rounded-xl bg-[#040813]/80 border border-white/9 flex items-center gap-3 text-xs"
              >
                <span className="text-(--text-secondary) font-medium">
                  {isRtl ? item.ar : item.en}
                </span>
                {pct > 0 && (
                  <LtrNumber variant="display" className="text-(--text-subtle) line-through">
                    {item.base}
                  </LtrNumber>
                )}
                <LtrNumber variant="display" className="font-extrabold text-(--sky-soft)">
                  {calc(item.base)} {isRtl ? 'ج.م' : 'EGP'}
                </LtrNumber>
              </div>
            ))}
          </div>
        </SpotlightCard>
      </div>

      <ScrollHorizonDivider />
    </section>
  );
}
