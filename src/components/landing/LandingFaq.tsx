'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react';
import { WhatsAppIcon } from '@/components/icons';

interface LandingFaqProps {
  onStartFreeClick?: () => void;
}

export function LandingFaq({ onStartFreeClick }: LandingFaqProps) {
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: isRtl
        ? 'هل تأخذون أي عمولة على طلبات الواتساب؟'
        : 'Do you charge any commission on WhatsApp orders?',
      a: isRtl
        ? 'لا، العمولة 0% تماماً. الطلبات تصل مباشرة من العميل إلى رقم واتساب مطعمك بدون أي وسيط أو نسبة مقتطعة.'
        : 'No. Commission is strictly 0% — orders go straight from your guest to your restaurant WhatsApp number.',
    },
    {
      q: isRtl
        ? 'هل أستطيع تغيير قالب وتصميم المنيو بعد الإطلاق؟'
        : 'Can I switch my menu template after launching?',
      a: isRtl
        ? 'بالتأكيد. يمكنك التبديل بين قوالب باقتك في أي وقت (مثل القالب النصي أو الشبكة أو الكافيه أو جدول الأسعار) بدون فقدان أي صنف أو سعر أو صورة — وتتغير الواجهة فوراً.'
        : 'Yes. Switch between any templates included in your plan anytime (text, grid, cafe, price table, etc.) without losing a single item, price, or photo.',
    },
    {
      q: isRtl
        ? 'هل يحتاج زبون المطعم إلى تحميل تطبيق؟'
        : 'Do my guests need to download an app?',
      a: isRtl
        ? 'لا، بمجرد مسح كود الـ QR يفتح المنيو مباشرة في متصفح الهاتف خلال أجزاء من الثانية على Android و iPhone.'
        : 'No. Scanning the QR code opens the digital menu immediately in any mobile browser on Android or iOS.',
    },
    {
      q: isRtl
        ? 'هل أحتاج شراء أجهزة كاشير أو طابعة خاصة للبدء؟'
        : 'Do I need special POS hardware or printers to start?',
      a: isRtl
        ? 'أبداً. يكفي أي هاتف يستقبل رسائل واتساب لإدارة الطلبات وتحديث الأسعار، ويمكنك البدء اليوم خلال 5 دقائق.'
        : 'Not at all. Any phone with WhatsApp is enough to receive orders and update your menu live within 5 minutes.',
    },
    {
      q: isRtl
        ? 'كيف يظهر شعار متحكم في الباقات المختلفة؟'
        : 'How does Mot7km branding work across plans?',
      a: isRtl
        ? 'في الباقة المجانية يظهر شريط تعريفي صغير أسفل المنيو، وفي باقة Starter يظهر سطر هادئ فقط في الفوتر، أما باقة Pro Brand فهي White-Label 100% بدون أي أثر لمتحكم.'
        : 'Free shows a compact footer banner, Starter shows a quiet Powered by Mot7km line, and Pro Brand is 100% white-label with zero Mot7km branding.',
    },
    {
      q: isRtl
        ? 'هل يمكنني تعديل الأسعار وإخفاء الأصناف غير المتوفرة بنفسي؟'
        : 'Can I edit prices and availability myself anytime?',
      a: isRtl
        ? 'نعم، من خلال تطبيق التاجر ولوحة التحكم يمكنك تعديل الأسعار، جدولة عروض Happy Hour، أو إخفاء أي صنف نفد ليظهر التحديث فوراً على كل الطاولات.'
        : 'Yes. Update prices, schedule Happy Hour sliders, or toggle out-of-stock items anytime with instant live sync across all tables.',
    },
    {
      q: isRtl
        ? 'كيف يتم تفعيل الاشتراكات المدفوعة؟'
        : 'How do I activate a paid plan?',
      a: isRtl
        ? 'تبدأ مجاناً فوراً، وعند الترقية لباقة Starter أو Pro Brand يتاح الدفع الإلكتروني أو التحويل البنكي والمحافظ الإلكترونية مع تفعيل سريع لحسابك.'
        : 'Start free right away, and upgrade anytime via electronic payment, bank transfer, or mobile wallets with fast activation.',
    },
  ];

  return (
    <section
      id="faq"
      className="border-t border-(--lp-border) bg-(--lp-bg-alt) py-16 sm:py-24"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-sm font-bold text-(--lp-accent)">
            {isRtl ? 'الأسئلة الشائعة' : 'FAQ'}
          </p>
          <h2 className="mt-2.5 text-balance text-2xl sm:text-4xl font-extrabold tracking-tight text-(--lp-ink)">
            {isRtl ? 'إجابات واضحة قبل أن تبدأ' : 'Clear answers before you launch'}
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            const triggerId = `faq-trigger-${idx}`;
            return (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-(--lp-border) bg-(--lp-surface)"
              >
                <button
                  id={triggerId}
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="focus-ring flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-start text-sm sm:text-base font-bold text-(--lp-ink) hover:bg-(--lp-bg-alt)/70 transition-colors cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-(--lp-ink-secondary) transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-(--lp-accent)' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className="border-t border-(--lp-border) px-5 py-4 text-sm leading-relaxed text-(--lp-ink-secondary)"
                  >
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Closing Apple-Style Conversion Card */}
        <div className="mt-12 rounded-3xl border border-(--lp-border) bg-(--lp-surface) p-6 sm:p-10 shadow-(--lp-shadow-card) flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-start max-w-lg">
            <h3 className="text-balance text-xl sm:text-2xl font-extrabold text-(--lp-ink)">
              {isRtl ? 'جاهز لزيادة مبيعات مطعمك اليوم؟' : 'Ready to launch your digital menu today?'}
            </h3>
            <p className="mt-2 text-pretty text-sm text-(--lp-ink-secondary)">
              {isRtl
                ? 'أنشئ المنيو الخاص بك مجاناً خلال 5 دقائق أو تواصل معنا مباشرة عبر واتساب لمساعدتك في الإعداد.'
                : 'Launch your menu for free in 5 minutes or chat directly with our team on WhatsApp.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto shrink-0">
            <button
              type="button"
              onClick={onStartFreeClick}
              className="focus-ring inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-(--lp-primary) hover:bg-(--lp-primary-hover) px-6 text-sm font-bold text-(--lp-on-primary) transition-transform duration-150 active:scale-[0.96] cursor-pointer"
            >
              <span>{isRtl ? 'ابدأ مجاناً الآن' : 'Start Free Now'}</span>
              <ArrowIcon size={16} strokeWidth={2.25} />
            </button>

            <a
              href="https://wa.me/201289099780"
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-(--lp-border-strong) bg-(--lp-bg-alt) hover:bg-(--lp-bg) px-5 text-sm font-semibold text-(--lp-ink) transition-colors"
            >
              <WhatsAppIcon size={16} className="text-(--lp-success)" />
              <span>{isRtl ? 'تواصل واتساب' : 'WhatsApp'}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
