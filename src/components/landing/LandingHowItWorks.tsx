'use client';

import { useLocale } from 'next-intl';
import { QrCode, SlidersHorizontal, UserPlus } from 'lucide-react';

export function LandingHowItWorks() {
  const locale = useLocale();
  const isRtl = locale === 'ar';

  const steps = [
    {
      number: '01',
      icon: UserPlus,
      title: isRtl ? 'سجّل مطعمك مجاناً' : 'Create your account',
      desc: isRtl
        ? 'اختر اسم مطعمك ورابط المنيو الخاص بك في أقل من دقيقة بدون بطاقة ائتمان.'
        : 'Set your restaurant name and unique menu link in under a minute.',
    },
    {
      number: '02',
      icon: SlidersHorizontal,
      title: isRtl ? 'أضف الأصناف والأسعار' : 'Add categories & prices',
      desc: isRtl
        ? 'ارفع الصور، الأحجام، رقم الواتساب، وألوان علامتك التجارية بسهولة.'
        : 'Upload photos, options, WhatsApp number, and your brand colors.',
    },
    {
      number: '03',
      icon: QrCode,
      title: isRtl ? 'اطبع الـ QR واستقبل الطلبات' : 'Print QR & receive orders',
      desc: isRtl
        ? 'ضع الرمز على الطاولات وابدأ باستقبال طلبات الواتساب وتقييمات Google فوراً.'
        : 'Place QR codes on tables and start receiving WhatsApp orders & reviews.',
    },
  ];

  return (
    <section
      id="how-it-works"
      className="border-t border-(--color-border) bg-(--color-surface-subtle)/50 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-[#2B9FD9]">
            {isRtl ? 'البدء السريع' : 'How It Works'}
          </span>
          <h2 className="mt-3 text-2xl sm:text-4xl font-bold tracking-tight leading-[1.2] text-(--color-text-primary)">
            {isRtl ? 'منيو مطعمك جاهز في 3 خطوات' : 'Go live in 3 simple steps'}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-(--color-text-secondary)">
            {isRtl
              ? 'لا تحتاج لمبرمج أو مصمم — خطوات بسيطة ويصبح المنيو الخاص بك متاحاً لكل عملائك.'
              : 'No developer or designer needed — launch your menu in minutes.'}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="rounded-2xl border border-(--color-border) bg-(--color-surface) p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
              >
                <div className="flex items-center justify-between">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#2B9FD9]/12 text-[#2B9FD9]">
                    <Icon size={18} strokeWidth={1.75} />
                  </div>
                  <span className="text-xs font-extrabold tracking-widest text-(--color-text-muted) tabular-nums">
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-(--color-text-primary)">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-(--color-text-secondary)">
                  {step.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
