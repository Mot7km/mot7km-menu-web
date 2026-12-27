'use client';

import { useState, useEffect, useRef } from 'react';
import { useLocale } from 'next-intl';
import { X, CheckCircle2, ArrowRight, ArrowLeft } from 'lucide-react';
import { WhatsAppIcon } from '@/components/icons';
import { OPTION_A_PLANS, type BillingCycle, type PlanId } from '@/data/pricing';
import { getStoredReferral, type ReferralAttribution } from '@/lib/referral';

interface LandingRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPlan?: PlanId;
  initialBilling?: BillingCycle;
}

const SUPPORT_WHATSAPP = '201289099780';

export function LandingRegisterModal({
  isOpen,
  onClose,
  initialPlan = 'pro_brand',
  initialBilling = 'monthly',
}: LandingRegisterModalProps) {
  const locale = useLocale();
  const isRTL = locale === 'ar';
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const [selectedPlan, setSelectedPlan] = useState<PlanId>(initialPlan);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(initialBilling);
  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [referral] = useState<ReferralAttribution | null>(() => getStoredReferral());
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Body scroll lock, Escape handling, focus trap, and focus restoration
  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus the dialog or first input cleanly
    const dialog = dialogRef.current;
    const firstInput = dialog?.querySelector<HTMLElement>('input, button');
    firstInput?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && dialog) {
        const focusables = Array.from(
          dialog.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first || !dialog.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !dialog.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentPlan = OPTION_A_PLANS.find((p) => p.id === selectedPlan) || OPTION_A_PLANS[0];
  const priceDisplay =
    currentPlan.monthlyPrice === 0
      ? isRTL
        ? '0 ج.م (مجاناً)'
        : '0 EGP (Free)'
      : billingCycle === 'annual'
        ? isRTL
          ? `${currentPlan.annualPrice.toLocaleString()} ج.م / سنة`
          : `${currentPlan.annualPrice.toLocaleString()} EGP / yr`
        : isRTL
          ? `${currentPlan.monthlyPrice.toLocaleString()} ج.م / شهر`
          : `${currentPlan.monthlyPrice.toLocaleString()} EGP / mo`;

  const buildWhatsappFallbackUrl = () => {
    const lines = [
      isRTL
        ? 'مرحباً فريق متحكم، أرغب في تفعيل منيو رقمي:'
        : 'Hello Mot7km team, I want to register:',
      `${isRTL ? 'اسم المطعم/الكافيه' : 'Business'}: ${businessName}`,
      `${isRTL ? 'الاسم' : 'Name'}: ${ownerName}`,
      `${isRTL ? 'الموبايل' : 'Phone'}: ${phone}`,
      email ? `${isRTL ? 'البريد' : 'Email'}: ${email}` : '',
      `${isRTL ? 'الباقة' : 'Plan'}: ${isRTL ? currentPlan.nameAr : currentPlan.nameEn} (${priceDisplay})`,
      referral?.ref ? `Ref: ${referral.ref} (${referral.utmSource || 'qr_footer'})` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(lines)}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !phone.trim()) return;

    setSubmitting(true);
    setApiError(null);

    try {
      const res = await fetch('/api/public/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: businessName.trim(),
          ownerName: ownerName.trim() || undefined,
          phone: phone.trim(),
          email: email.trim() || undefined,
          planId: selectedPlan,
          billingCycle,
          referralSlug: referral?.ref || undefined,
          utmSource: referral?.utmSource || undefined,
          utmMedium: referral?.utmMedium || undefined,
          utmCampaign: referral?.utmCampaign || undefined,
          locale,
        }),
      });

      if (res.ok) {
        setSubmitted(true);
      } else {
        setApiError(
          isRTL
            ? 'تعذّر إرسال الطلب تلقائياً الآن — يمكنك إرساله مباشرة عبر واتساب خلال ثانية.'
            : 'Could not reach the registration service right now — you can submit directly via WhatsApp below.'
        );
      }
    } catch {
      setApiError(
        isRTL
          ? 'حدث خطأ في الاتصال — يمكنك إرسال طلبك مباشرة عبر واتساب.'
          : 'Connection error — you can send your registration directly via WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center p-4"
      style={{
        paddingTop: 'max(1rem, env(safe-area-inset-top, 0px))',
        paddingBottom: 'max(1rem, env(safe-area-inset-bottom, 0px))',
      }}
    >
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="register-modal-title"
        className="relative z-10 w-full max-w-lg max-h-[90dvh] overflow-y-auto overscroll-contain rounded-3xl border border-(--lp-border) bg-(--lp-surface) p-6 sm:p-8 text-(--lp-ink) shadow-(--lp-shadow-stage)"
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-bold text-(--lp-accent)">
              {isRTL ? 'ابدأ منيو مطعمك الآن' : 'Launch Your Digital Menu'}
            </p>
            <h3
              id="register-modal-title"
              className="mt-1 text-xl sm:text-2xl font-extrabold text-(--lp-ink)"
            >
              {isRTL ? 'تسجيل حساب جديد' : 'Create Your Account'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isRTL ? 'إغلاق نافذة التسجيل' : 'Close registration dialog'}
            className="focus-ring inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-(--lp-border) bg-(--lp-bg-alt) text-(--lp-ink-secondary) hover:text-(--lp-ink) transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {referral?.ref && (
          <div className="mb-4 rounded-2xl border border-(--lp-success-border) bg-(--lp-success-soft) px-3.5 py-2.5 text-xs font-semibold text-(--lp-success-ink)">
            {isRTL
              ? `تم ربط إحالة الشريك: @${referral.ref}`
              : `Partner referral linked: @${referral.ref}`}
          </div>
        )}

        {submitted ? (
          <div className="py-8 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-(--lp-success-soft) text-(--lp-success-ink)">
              <CheckCircle2 size={32} />
            </div>
            <h4 className="text-xl font-extrabold text-(--lp-ink)">
              {isRTL ? 'تم استلام طلبك بنجاح' : 'Registration Received'}
            </h4>
            <p className="mx-auto max-w-sm text-sm text-(--lp-ink-secondary)">
              {isRTL
                ? 'سيتواصل معك فريق متحكم خلال دقائق لتفعيل حسابك وباقتك المختارة.'
                : 'The Mot7km team will reach out shortly to activate your selected plan.'}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="focus-ring mt-2 min-h-11 rounded-full bg-(--lp-ink-btn) hover:bg-(--lp-ink-btn-hover) px-8 text-sm font-bold text-(--lp-on-ink-btn) cursor-pointer"
            >
              {isRTL ? 'حسناً' : 'Done'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Plan Selector */}
            <fieldset>
              <legend className="sr-only">
                {isRTL ? 'اختر الباقة' : 'Choose plan'}
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {OPTION_A_PLANS.map((plan) => {
                  const active = plan.id === selectedPlan;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedPlan(plan.id)}
                      className={`focus-ring min-h-14 rounded-2xl border px-2 py-2 text-center text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? 'border-(--lp-primary) bg-(--lp-accent-soft) text-(--lp-accent)'
                          : 'border-(--lp-border) bg-(--lp-bg-alt) text-(--lp-ink-secondary) hover:text-(--lp-ink)'
                      }`}
                    >
                      <div className="truncate">{isRTL ? plan.nameAr : plan.nameEn}</div>
                      <div className="mt-0.5 text-xs font-extrabold tabular-nums">
                        {plan.monthlyPrice === 0
                          ? isRTL
                            ? '0 ج.م'
                            : '0 EGP'
                          : billingCycle === 'annual'
                            ? `${plan.annualPrice.toLocaleString()}`
                            : `${plan.monthlyPrice.toLocaleString()}`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {selectedPlan !== 'free' && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-(--lp-border) bg-(--lp-bg-alt) px-3.5 py-2 text-xs">
                <span className="font-semibold text-(--lp-ink-secondary)">
                  {isRTL ? 'دورة الفوترة:' : 'Billing cycle:'}
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    aria-pressed={billingCycle === 'monthly'}
                    onClick={() => setBillingCycle('monthly')}
                    className={`focus-ring min-h-9 rounded-full px-3 font-bold cursor-pointer ${
                      billingCycle === 'monthly'
                        ? 'bg-(--lp-ink-btn) text-(--lp-on-ink-btn)'
                        : 'text-(--lp-ink-secondary) hover:text-(--lp-ink)'
                    }`}
                  >
                    {isRTL ? 'شهري' : 'Monthly'}
                  </button>
                  <button
                    type="button"
                    aria-pressed={billingCycle === 'annual'}
                    onClick={() => setBillingCycle('annual')}
                    className={`focus-ring min-h-9 rounded-full px-3 font-bold cursor-pointer ${
                      billingCycle === 'annual'
                        ? 'bg-(--lp-success) text-(--lp-on-success)'
                        : 'text-(--lp-ink-secondary) hover:text-(--lp-ink)'
                    }`}
                  >
                    {isRTL ? 'سنوي (شهرين مجاناً)' : 'Annual (2 mo free)'}
                  </button>
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="reg-business-name"
                className="mb-1.5 block text-xs font-bold text-(--lp-ink)"
              >
                {isRTL ? 'اسم المطعم أو الكافيه *' : 'Restaurant / Cafe Name *'}
              </label>
              <input
                id="reg-business-name"
                name="organization"
                type="text"
                required
                autoComplete="organization"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder={isRTL ? 'مثال: كافيه النخبة' : 'e.g. Elite Specialty Cafe'}
                className="focus-ring w-full min-h-11 rounded-xl border border-(--lp-border-strong) bg-(--lp-bg-alt) px-3.5 py-2.5 text-base sm:text-sm text-(--lp-ink) placeholder:text-(--lp-ink-muted)"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="reg-owner-name"
                  className="mb-1.5 block text-xs font-bold text-(--lp-ink)"
                >
                  {isRTL ? 'اسم المسؤول' : 'Your Name'}
                </label>
                <input
                  id="reg-owner-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder={isRTL ? 'الاسم الكامل' : 'Full name'}
                  className="focus-ring w-full min-h-11 rounded-xl border border-(--lp-border-strong) bg-(--lp-bg-alt) px-3.5 py-2.5 text-base sm:text-sm text-(--lp-ink) placeholder:text-(--lp-ink-muted)"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-phone"
                  className="mb-1.5 block text-xs font-bold text-(--lp-ink)"
                >
                  {isRTL ? 'رقم الموبايل / الواتساب *' : 'Phone / WhatsApp *'}
                </label>
                <input
                  id="reg-phone"
                  name="tel"
                  type="tel"
                  required
                  dir="ltr"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01012345678"
                  className="focus-ring w-full min-h-11 rounded-xl border border-(--lp-border-strong) bg-(--lp-bg-alt) px-3.5 py-2.5 text-base sm:text-sm text-(--lp-ink) placeholder:text-(--lp-ink-muted)"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="mb-1.5 block text-xs font-bold text-(--lp-ink)"
              >
                {isRTL ? 'البريد الإلكتروني (اختياري)' : 'Email (optional)'}
              </label>
              <input
                id="reg-email"
                name="email"
                type="email"
                dir="ltr"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@restaurant.com"
                className="focus-ring w-full min-h-11 rounded-xl border border-(--lp-border-strong) bg-(--lp-bg-alt) px-3.5 py-2.5 text-base sm:text-sm text-(--lp-ink) placeholder:text-(--lp-ink-muted)"
              />
            </div>

            {apiError && (
              <div
                role="alert"
                className="rounded-2xl border border-(--lp-warning-border) bg-(--lp-warning-soft) p-3.5 text-xs text-(--lp-warning-ink) space-y-2.5"
              >
                <p className="font-semibold leading-relaxed">{apiError}</p>
                <a
                  href={buildWhatsappFallbackUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring inline-flex min-h-10 items-center gap-2 rounded-full bg-(--lp-success) hover:bg-(--lp-success-hover) px-4 text-xs font-bold text-(--lp-on-success)"
                >
                  <WhatsAppIcon size={14} />
                  <span>{isRTL ? 'إرسال الطلب عبر واتساب' : 'Send via WhatsApp'}</span>
                </a>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="focus-ring flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-(--lp-primary) hover:bg-(--lp-primary-hover) px-6 text-sm font-bold text-(--lp-on-primary) transition-transform duration-150 active:scale-[0.97] cursor-pointer disabled:opacity-60"
            >
              <span>
                {submitting
                  ? isRTL
                    ? 'جاري التسجيل...'
                    : 'Submitting...'
                  : isRTL
                    ? `تأكيد التسجيل (${priceDisplay})`
                    : `Register (${priceDisplay})`}
              </span>
              <ArrowIcon size={16} strokeWidth={2.25} />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
