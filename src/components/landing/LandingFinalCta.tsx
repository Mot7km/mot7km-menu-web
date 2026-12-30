'use client';

import { useState, useMemo, useCallback, type MouseEvent } from 'react';
import Image from 'next/image';
import { useLocale } from 'next-intl';
import {
  MessageCircle,
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Copy,
  Check,
  Crown,
} from 'lucide-react';
import { MOT7KM_BRAND, buildWhatsAppUrl } from '@/lib/constants';
import { getStoredReferral } from '@/lib/referral';
import { generateQrMatrix, qrMatrixToPath } from '@/lib/qr';
import LtrNumber from '@/components/landing/ui/LtrNumber';
import SpotlightCard from '@/components/landing/ui/SpotlightCard';

function LaunchQrSvg({ url, label }: { url: string; label: string }) {
  const { total, pathData } = useMemo(() => {
    const matrix = generateQrMatrix(url);
    const quiet = 2;
    return {
      total: matrix.length + quiet * 2,
      pathData: qrMatrixToPath(matrix, quiet),
    };
  }, [url]);

  return (
    <svg
      viewBox={`0 0 ${total} ${total}`}
      role="img"
      aria-label={label}
      className="w-24 h-24 rounded-xl bg-white p-1.5 shadow-[0_10px_28px_rgba(2,6,23,0.55)] shrink-0"
      shapeRendering="crispEdges"
    >
      <rect width={total} height={total} fill="#FFFFFF" />
      <path d={pathData} fill="#050914" />
    </svg>
  );
}

export function LandingFinalCta() {
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const [copiedPhone, setCopiedPhone] = useState(false);

  const message = isRtl
    ? 'أهلاً متحكم، هبعتلكم صورة منيو مطعمي لتجهيزه مجاناً وتجربة 14 يوم'
    : 'Hello Mot7km, I want to send photos of my menu for free onboarding and the 14-day trial';

  const handleClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      const refCode = getStoredReferral()?.ref;
      if (refCode) {
        event.currentTarget.href = buildWhatsAppUrl(message, refCode);
      }
    },
    [message]
  );

  const handleCopyPhone = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(MOT7KM_BRAND.whatsappDisplay);
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  }, []);

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      className="relative py-20 sm:py-24 lg:py-28 bg-transparent overflow-x-clip"
    >
      <div className="mx-auto w-full max-w-(--container-max) px-4 sm:px-6 lg:px-8">
        <SpotlightCard
          variant="sky"
          radiusClass="rounded-[30px]"
          innerRadiusClass="rounded-[28.5px]"
          topGlowGradient="radial-gradient(ellipse 72% 55% at 50% -12%, rgba(24,138,194,0.32) 0%, rgba(20,184,166,0.12) 44%, transparent 76%)"
          innerClassName="p-6 sm:p-10 lg:p-12 xl:p-14"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-blueprint-radial opacity-50"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-start">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/4.5 border border-white/12 mb-5">
                <LtrNumber className="text-[10.5px] font-bold text-(--sky-soft)">06</LtrNumber>
                <span aria-hidden="true" className="w-px h-3 bg-white/16" />
                <span className="eyebrow-latin text-[11px] font-semibold text-(--text-secondary)">
                  {isRtl ? 'تجهيز فوري بالـ AI' : 'INSTANT AI ONBOARDING'}
                </span>
              </div>

              <h2
                className={`font-display font-extrabold text-[clamp(1.7rem,3vw,2.75rem)] heading-metallic mb-4 max-w-[22ch] ${
                  isRtl ? 'leading-[1.26] tracking-normal' : 'leading-[1.1] tracking-[-0.025em]'
                }`}
              >
                {isRtl ? (
                  <>
                    ابعت صورة منيو مطعمك على واتساب{' '}
                    <span className="text-accent-sky">وهنجهزهولك مجاناً في دقايق</span>
                  </>
                ) : (
                  <>
                    Send a photo of your menu on WhatsApp —{' '}
                    <span className="text-accent-sky">live & branded in minutes</span>
                  </>
                )}
              </h2>

              <p className="text-sm sm:text-base text-(--text-secondary) leading-[1.7] max-w-[52ch] mb-7">
                {isRtl
                  ? 'جرّب Pro Brand لمدة 14 يوم بدون بطاقة ائتمانية — كل ما تحتاجه صورة واحدة لمنيو مطعمك لنبدأ فوراً.'
                  : 'Test Pro Brand free for 14 days with no card required — one photo of your menu is all we need.'}
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto mb-5">
                <a
                  href={buildWhatsAppUrl(message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleClick}
                  className="w-full sm:w-auto min-h-[50px] px-7 rounded-xl btn-whatsapp-solid font-display font-bold text-sm sm:text-[15px] inline-flex items-center justify-center gap-2.5 whitespace-nowrap"
                >
                  <MessageCircle size={17} aria-hidden="true" />
                  <span>{isRtl ? 'ابعت المنيو على واتساب' : 'Send Menu on WhatsApp'}</span>
                  <ArrowRight size={15} className="rtl:rotate-180" aria-hidden="true" />
                </a>

                <a
                  href={MOT7KM_BRAND.domain}
                  className="w-full sm:w-auto min-h-[50px] px-6 rounded-xl btn-secondary font-display font-semibold text-sm sm:text-[15px] inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <span>{isRtl ? 'زيارة mot7km.store' : 'Visit mot7km.store'}</span>
                  <ArrowUpRight size={15} className="text-(--mot7km-glow)" aria-hidden="true" />
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs text-(--text-muted)">
                {(isRtl
                  ? ['14 يوم تجربة مجانية', 'بدون بطاقة ائتمانية', '0% عمولة على الطلبات']
                  : ['14-day free trial', 'No credit card', '0% order fees']
                ).map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <ShieldCheck size={13.5} className="text-(--teal-soft)" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-[#040813]/85 backdrop-blur-xl border border-white/11 p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/8">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Image
                      src="/assets/logo/mot7km_logo%20(2).png"
                      alt="Mot7km"
                      width={28}
                      height={28}
                      loading="lazy"
                      className="w-7 h-7 object-contain shrink-0"
                    />
                    <div className="leading-tight min-w-0">
                      <div dir="ltr" className="font-latin font-bold text-sm text-white truncate">
                        Mot7km Concierge
                      </div>
                      <div className="text-[11px] text-(--text-muted)">
                        {isRtl ? 'تجهيز المنيو وتفعيل الحساب' : 'Menu setup & activation'}
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-(--whatsapp-green)/14 border border-(--whatsapp-green)/32 text-[10.5px] font-bold text-(--color-whatsapp) shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-(--color-whatsapp)" />
                    {isRtl ? 'رد فوري' : 'Fast Reply'}
                  </span>
                </div>

                <div className="hidden md:flex items-center gap-4">
                  <LaunchQrSvg
                    url={`https://wa.me/${MOT7KM_BRAND.whatsappNumber}`}
                    label={
                      isRtl
                        ? 'كود QR لفتح محادثة واتساب متحكم مباشرة'
                        : 'QR code to open Mot7km WhatsApp chat'
                    }
                  />
                  <div className="flex flex-col items-start gap-2 min-w-0 flex-1">
                    <p className="text-xs font-semibold text-white leading-relaxed">
                      {isRtl
                        ? 'امسح الكود بكاميرا موبايلك لفتح واتساب فوراً'
                        : 'Scan with your phone camera to launch WhatsApp'}
                    </p>
                    <button
                      type="button"
                      onClick={handleCopyPhone}
                      className="inline-flex items-center gap-2 min-h-[38px] px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/11 text-xs font-semibold text-(--sky-soft) cursor-pointer"
                    >
                      {copiedPhone ? (
                        <>
                          <Check size={13.5} className="text-(--teal-soft)" />
                          <span className="text-(--teal-soft)">{isRtl ? 'تم النسخ' : 'Copied!'}</span>
                        </>
                      ) : (
                        <>
                          <LtrNumber>{MOT7KM_BRAND.whatsappDisplay}</LtrNumber>
                          <Copy size={13} className="opacity-80" />
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <a
                  href={`${MOT7KM_BRAND.domain}/pricing`}
                  className="group flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl bg-(--founding-gold-deep)/10 hover:bg-(--founding-gold-deep)/18 border border-(--founding-gold)/32 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-(--founding-gold)/15 border border-(--founding-gold)/35 flex items-center justify-center text-(--founding-gold) shrink-0">
                      <Crown size={14} />
                    </span>
                    <div className="min-w-0 leading-tight">
                      <div className="text-xs font-bold text-(--founding-gold) truncate">
                        Founding 30 • 665 {isRtl ? 'ج.م/شهر' : 'EGP/mo'}
                      </div>
                      <div className="text-[11px] text-(--text-secondary) truncate">
                        {isRtl ? 'خصم 30% ثابت لأول 30 مطعم وكافيه' : 'Locked 30% off for first 30 venues'}
                      </div>
                    </div>
                  </div>
                  <ArrowRight size={14} className="text-(--founding-gold) rtl:rotate-180 shrink-0" />
                </a>
              </div>
            </div>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}
