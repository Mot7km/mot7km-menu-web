'use client';

import { useState, useCallback, type MouseEvent } from 'react';
import { useLocale } from 'next-intl';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, HelpCircle, MessageCircle, ArrowUpRight } from 'lucide-react';
import { MOT7KM_BRAND, buildWhatsAppUrl } from '@/lib/constants';
import { getStoredReferral } from '@/lib/referral';
import LtrNumber from '@/components/landing/ui/LtrNumber';
import SpotlightCard from '@/components/landing/ui/SpotlightCard';
import ScrollHorizonDivider from '@/components/landing/ui/ScrollHorizonDivider';

interface LandingFaqProps {
  onStartFreeClick?: unknown;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const FAQ_ITEMS = [
  {
    qAr: 'إزاي أدفع الاشتراك عبر InstaPay؟',
    aAr: `بتحوّل قيمة الباقة على InstaPay للرقم ${MOT7KM_BRAND.instapayNumber} وتبعت الإيصال على واتساب ${MOT7KM_BRAND.whatsappDisplay}، وبنفعّل حسابك خلال 15–30 دقيقة.`,
    qEn: 'How do I pay via InstaPay?',
    aEn: `Transfer your plan fee via InstaPay to ${MOT7KM_BRAND.instapayNumber}, send the receipt on WhatsApp (${MOT7KM_BRAND.whatsappDisplay}), and we activate your account in 15–30 minutes.`,
  },
  {
    qAr: 'إيه اللي بيحصل بعد ما تخلص تجربة الـ 14 يوم المجانية؟',
    aAr: 'التجربة بدون بطاقة ائتمانية فمفيش أي خصم تلقائي. بعد الـ 14 يوم تقدر تختار الباقة المناسبة لك أو تكمل على باقة Free المجانية ومنيو مطعمك يفضل شغال.',
    qEn: 'What happens after the 14-day free trial?',
    aEn: 'No credit card is required, so there are zero surprise charges. After 14 days you can upgrade or continue on the Free plan without losing menu data.',
  },
  {
    qAr: 'هل العميل لازم ينزّل تطبيق عشان يفتح المنيو؟',
    aAr: 'لا نهائياً. العميل بيمسح كود الـ QR بكاميرا الموبايل وبيفتح منيو مطعمك فوراً على المتصفح في أقل من ثانية.',
    qEn: 'Do guests need to download an app?',
    aEn: 'Never. Guests scan the QR code with their camera and your menu opens straight in the browser in under a second.',
  },
  {
    qAr: 'هل في أي عمولة على طلبات واتساب أو مصاريف مخفية؟',
    aAr: 'لا. طلبات واتساب بـ 0% عمولة بالكامل وبتدخللك مباشرةً على رقم مطعمك بدون أي وسيط أو مصاريف مخفية.',
    qEn: 'Are there any commissions on WhatsApp orders?',
    aEn: 'Zero. WhatsApp orders carry 0% commission and arrive directly on your WhatsApp number with no hidden fees.',
  },
  {
    qAr: 'هل أقدر أغيّر قالب المنيو بعد الإطلاق؟',
    aAr: 'بالتأكيد. تقدر تبدّل بين قوالب باقتك في أي وقت بدون ما تفقد أي صنف أو سعر أو صورة — وتتغير الواجهة فوراً.',
    qEn: 'Can I switch menu templates after launching?',
    aEn: 'Yes. Switch between any templates in your plan anytime without losing items, prices, or photos.',
  },
  {
    qAr: 'إزاي ميزة Google Review Boost متوافقة مع سياسات Google؟',
    aAr: 'الرابط المباشر لتقييم Google Maps بيظهر بوضوح لكل عميل بدون أي حجب، ومعاه اختيار تواصل مباشر مع الإدارة لأي ملاحظة سريعة.',
    qEn: 'Is Google Review Boost compliant with Google policies?',
    aEn: 'Yes. Your direct Google Maps review link stays visible to every guest with zero gating, alongside an optional quick feedback channel.',
  },
] as const;

export function LandingFaq(_props: LandingFaqProps) {
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const supportMsg = isRtl
    ? 'أهلاً متحكم، عندي استفسار بخصوص منيو مطعمي'
    : 'Hello Mot7km, I have a question about setting up my restaurant menu';

  const handleSupportClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      const refCode = getStoredReferral()?.ref;
      if (refCode) {
        event.currentTarget.href = buildWhatsAppUrl(supportMsg, refCode);
      }
    },
    [supportMsg]
  );

  return (
    <section
      id="faq"
      dir={isRtl ? 'rtl' : 'ltr'}
      className="relative py-20 sm:py-24 lg:py-28 bg-transparent overflow-x-clip"
    >
      <div className="mx-auto w-full max-w-(--container-max) px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Sticky Header + Quick Support */}
          <div className="lg:col-span-5 lg:sticky lg:top-[112px]">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/3.5 border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.10)] backdrop-blur-md mb-4">
              <LtrNumber className="text-[10.5px] font-bold text-(--sky-soft)">05</LtrNumber>
              <span aria-hidden="true" className="w-px h-3 bg-white/14" />
              <HelpCircle size={13} className="text-(--mot7km-glow) shrink-0" aria-hidden="true" />
              <span className="eyebrow-latin text-[11px] font-semibold text-(--text-secondary)">
                {isRtl ? 'الأسئلة الشائعة' : 'FAQ'}
              </span>
            </div>

            <h2
              className={`font-display font-extrabold text-[clamp(1.65rem,3vw,2.5rem)] heading-metallic mb-3.5 ${
                isRtl ? 'leading-[1.28] tracking-normal' : 'leading-[1.14] tracking-[-0.025em]'
              }`}
            >
              {isRtl ? (
                <>
                  عندك سؤال؟{' '}
                  <span className="heading-metallic-muted">إجابات واضحة ومباشرة.</span>
                </>
              ) : (
                <>
                  Have questions?{' '}
                  <span className="heading-metallic-muted">Clear, direct answers.</span>
                </>
              )}
            </h2>

            <p className="text-sm sm:text-[15px] text-(--text-secondary) leading-[1.7] max-w-[42ch] mb-7">
              {isRtl
                ? 'كل التفاصيل اللي تهمك عن الدفع بـ InstaPay، التجربة المجانية، وتجهيز منيو مكانك.'
                : 'Everything you need to know about InstaPay setup, free trials, and launching your menu.'}
            </p>

            <SpotlightCard
              variant="default"
              radiusClass="rounded-[22px]"
              innerRadiusClass="rounded-[21px]"
              innerClassName="p-5 space-y-4"
            >
              <div>
                <h3 className="font-display font-bold text-base text-white mb-1">
                  {isRtl ? 'لسه عندك استفسار خاص بمطعمك؟' : 'Still have a specific question?'}
                </h3>
                <p className="text-xs sm:text-[13px] text-(--text-muted) leading-relaxed">
                  {isRtl
                    ? 'فريقنا متاح مباشرة على واتساب للرد خلال دقائق.'
                    : 'Reach our team straight on WhatsApp for a quick reply.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={buildWhatsAppUrl(supportMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleSupportClick}
                  aria-label={
                    isRtl
                      ? `اسأل فريق متحكم عبر واتساب ${MOT7KM_BRAND.whatsappDisplay}`
                      : `Ask Mot7km support on WhatsApp ${MOT7KM_BRAND.whatsappDisplay}`
                  }
                  className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-(--whatsapp-green)/14 hover:bg-(--whatsapp-green)/22 border border-(--whatsapp-green)/35 text-xs font-bold text-(--color-whatsapp) transition-colors"
                >
                  <MessageCircle size={14} aria-hidden="true" />
                  <LtrNumber>{MOT7KM_BRAND.whatsappDisplay}</LtrNumber>
                </a>

                <a
                  href={`${MOT7KM_BRAND.domain}/contact`}
                  className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl btn-secondary text-xs font-semibold"
                >
                  <span>{isRtl ? 'تواصل معنا' : 'Contact us'}</span>
                  <ArrowUpRight size={13} className="text-(--mot7km-glow)" aria-hidden="true" />
                </a>
              </div>
            </SpotlightCard>
          </div>

          {/* Accordion Stack */}
          <div className="lg:col-span-7 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              const numLabel = String(idx + 1).padStart(2, '0');
              return (
                <SpotlightCard
                  key={item.qAr}
                  variant={isOpen ? 'sky' : 'default'}
                  radiusClass="rounded-[20px]"
                  innerRadiusClass="rounded-[18.5px]"
                >
                  {isOpen && (
                    <motion.span
                      layoutId="lp-faq-active-bar"
                      aria-hidden="true"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="pointer-events-none absolute inset-y-3 start-0 w-[2.5px] rounded-full bg-linear-to-b from-[#38BDF8] to-[#14B8A6] z-20"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="relative z-10 w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 text-start cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <LtrNumber
                        className={
                          isOpen
                            ? 'text-[11px] font-bold px-2 py-0.5 rounded-full bg-(--mot7km-glow)/14 border border-(--mot7km-glow)/35 text-(--sky-soft) shrink-0'
                            : 'text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/4 border border-white/8 text-(--text-muted) shrink-0'
                        }
                      >
                        {numLabel}
                      </LtrNumber>
                      <span className="font-display font-bold text-sm sm:text-base text-white leading-snug">
                        {isRtl ? item.qAr : item.qEn}
                      </span>
                    </div>
                    <span className="w-8 h-8 rounded-full border border-white/10 bg-white/4 flex items-center justify-center text-(--text-muted) shrink-0">
                      <ChevronDown
                        size={16}
                        className={`transition-transform duration-200 ${isOpen ? 'rotate-180 text-(--sky-soft)' : ''}`}
                      />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-5 pt-3.5 text-sm text-(--text-secondary) leading-[1.75] border-t border-white/7">
                          {isRtl ? item.aAr : item.aEn}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </SpotlightCard>
              );
            })}
          </div>
        </div>
      </div>

      <ScrollHorizonDivider />
    </section>
  );
}
