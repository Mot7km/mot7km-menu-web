'use client';

import { useState } from 'react';
import { Check, ArrowRight, ArrowLeft, Star } from 'lucide-react';
import { useLocale } from 'next-intl';
import { OPTION_A_PLANS, type BillingCycle, type PlanId } from '@/data/pricing';

interface LandingPricingProps {
  onSelectPlan?: (planId: PlanId, billingCycle: BillingCycle) => void;
}

export function LandingPricing({ onSelectPlan }: LandingPricingProps) {
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const [isAnnual, setIsAnnual] = useState(false);

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const billingCycle: BillingCycle = isAnnual ? 'annual' : 'monthly';

  return (
    <section
      id="plans"
      className="relative border-t border-(--lp-border) bg-(--lp-bg) py-16 sm:py-24"
    >
      <div id="pricing" className="absolute -top-20 pointer-events-none" aria-hidden="true" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center mb-10">
          <p className="text-sm font-bold text-(--lp-accent)">
            {isRtl ? 'الأسعار والباقات' : 'Transparent Pricing'}
          </p>
          <h2 className="mt-2.5 text-balance text-2xl sm:text-4xl font-extrabold tracking-tight leading-[1.18] text-(--lp-ink)">
            {isRtl ? 'اختر الباقة المناسبة لحجم مطعمك' : 'Plans built for every restaurant stage'}
          </h2>
          <p className="mt-3 text-pretty text-sm sm:text-base leading-relaxed text-(--lp-ink-secondary)">
            {isRtl
              ? 'ابدأ بالمنيو المجاني اليوم، ورقّ لطلبات واتساب أو الهوية البيضاء الكاملة وقتما تشاء.'
              : 'Start free today, then upgrade for WhatsApp ordering or 100% white-label branding anytime.'}
          </p>
        </div>

        {/* Single Clean Billing Interval Segmented Control (zero redundant duplicate badge) */}
        <div className="flex items-center justify-center mb-12">
          <div
            role="tablist"
            aria-label={isRtl ? 'دورة الفوترة' : 'Billing cycle'}
            className="inline-flex items-center rounded-full border border-(--lp-border) bg-(--lp-bg-alt) p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isAnnual}
              onClick={() => setIsAnnual(false)}
              className={`focus-ring min-h-10 rounded-full px-5 text-sm font-bold transition-colors cursor-pointer ${
                !isAnnual
                  ? 'bg-(--lp-ink-btn) text-(--lp-on-ink-btn)'
                  : 'text-(--lp-ink-secondary) hover:text-(--lp-ink)'
              }`}
            >
              {isRtl ? 'شهري' : 'Monthly'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isAnnual}
              onClick={() => setIsAnnual(true)}
              className={`focus-ring inline-flex min-h-10 items-center gap-2 rounded-full px-5 text-sm font-bold transition-colors cursor-pointer ${
                isAnnual
                  ? 'bg-(--lp-ink-btn) text-(--lp-on-ink-btn)'
                  : 'text-(--lp-ink-secondary) hover:text-(--lp-ink)'
              }`}
            >
              <span>{isRtl ? 'سنوي' : 'Annual'}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                  isAnnual
                    ? 'bg-(--lp-success) text-(--lp-on-success)'
                    : 'bg-(--lp-success-soft) text-(--lp-success-ink)'
                }`}
              >
                {isRtl ? 'شهرين مجاناً' : '2 mo free'}
              </span>
            </button>
          </div>
        </div>

        {/* 3 Plans Grid (zero protruding badge overlap on mobile) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto items-stretch">
          {OPTION_A_PLANS.map((plan) => {
            const isFree = plan.monthlyPrice === 0;
            const displayAmount = isAnnual ? plan.annualPrice : plan.monthlyPrice;
            const regularAnnualTotal = plan.monthlyPrice * 12;
            const features = isRtl ? plan.featuresAr : plan.featuresEn;
            const badgeText = isRtl ? plan.badgeAr : plan.badgeEn;

            return (
              <div
                key={plan.id}
                className={`flex flex-col rounded-3xl p-6 sm:p-8 transition-shadow ${
                  plan.popular
                    ? 'border-2 border-(--lp-primary) bg-(--lp-surface) shadow-(--lp-shadow-stage)'
                    : 'border border-(--lp-border) bg-(--lp-bg-alt)'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-extrabold text-(--lp-ink)">
                      {isRtl ? plan.nameAr : plan.nameEn}
                    </h3>
                    {badgeText && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-(--lp-accent-soft) border border-(--lp-accent-border) px-3 py-1 text-xs font-bold text-(--lp-accent) shrink-0">
                        <Star size={12} className="fill-current" />
                        <span>{badgeText}</span>
                      </span>
                    )}
                  </div>

                  <p className="mt-2 min-h-11 text-sm leading-relaxed text-(--lp-ink-secondary)">
                    {isRtl ? plan.descriptionAr : plan.descriptionEn}
                  </p>

                  <div className="mt-5 flex items-baseline gap-2.5">
                    <span className="text-4xl sm:text-5xl font-extrabold text-(--lp-ink) tabular-nums tracking-tight">
                      {displayAmount.toLocaleString()}
                    </span>
                    <div className="flex flex-col">
                      {isAnnual && !isFree && (
                        <span className="text-xs font-semibold text-(--lp-ink-muted) line-through tabular-nums">
                          {regularAnnualTotal.toLocaleString()}
                        </span>
                      )}
                      <span className="text-xs sm:text-sm font-semibold text-(--lp-ink-secondary)">
                        {isFree
                          ? isRtl
                            ? 'ج.م · مجاناً للأبد'
                            : 'EGP · Free forever'
                          : isAnnual
                            ? isRtl
                              ? 'ج.م / سنة'
                              : 'EGP / year'
                            : isRtl
                              ? 'ج.م / شهر'
                              : 'EGP / month'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="my-6 h-px w-full bg-(--lp-border)" />

                <ul className="mb-8 flex-1 space-y-3">
                  {features.map((feature, j) => (
                    <li key={j} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-(--lp-success-soft) text-(--lp-success-ink)">
                        <Check size={12} strokeWidth={2.75} />
                      </span>
                      <span className="text-sm leading-relaxed text-(--lp-ink)">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => onSelectPlan?.(plan.id, billingCycle)}
                  className={`focus-ring inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-bold transition-transform duration-150 active:scale-[0.97] cursor-pointer ${
                    plan.popular
                      ? 'bg-(--lp-primary) hover:bg-(--lp-primary-hover) text-(--lp-on-primary)'
                      : 'border border-(--lp-border-strong) bg-(--lp-surface) hover:bg-(--lp-bg-alt) text-(--lp-ink)'
                  }`}
                >
                  <span>{isRtl ? plan.ctaAr : plan.ctaEn}</span>
                  <ArrowIcon size={16} strokeWidth={2.25} />
                </button>
              </div>
            );
          })}
        </div>

        {/* Commercial Trust Line */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm font-semibold text-(--lp-ink-secondary)">
          <span>{isRtl ? '0% عمولة على الطلبات' : '0% order commission'}</span>
          <span aria-hidden="true" className="text-(--lp-border-strong)">
            ·
          </span>
          <span>
            {isRtl
              ? 'دعم التحويل البنكي والمحافظ الإلكترونية'
              : 'Bank transfer & mobile wallets supported'}
          </span>
          <span aria-hidden="true" className="text-(--lp-border-strong)">
            ·
          </span>
          <span>{isRtl ? 'ترقية أو إلغاء في أي وقت' : 'Upgrade or cancel anytime'}</span>
        </div>
      </div>
    </section>
  );
}
