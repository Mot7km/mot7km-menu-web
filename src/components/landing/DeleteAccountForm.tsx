'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { AlertTriangle, CheckCircle2, Mail, Trash2 } from 'lucide-react';

export function DeleteAccountForm() {
  const locale = useLocale();
  const isRTL = locale === 'ar';

  const [identifier, setIdentifier] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [reason, setReason] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [fallbackMailto, setFallbackMailto] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !confirmed) return;

    setSubmitting(true);
    setFallbackMailto(false);

    try {
      const res = await fetch('/api/public/account-deletion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: identifier.trim(),
          businessName: businessName.trim() || undefined,
          reason: reason.trim() || undefined,
          locale,
          requestedAt: new Date().toISOString(),
        }),
      });

      if (res.ok) {
        setSubmitted(true);
      } else {
        setFallbackMailto(true);
      }
    } catch {
      setFallbackMailto(true);
    } finally {
      setSubmitting(false);
    }
  };

  const mailtoHref = `mailto:mot7km@gmail.com?subject=${encodeURIComponent(
    isRTL
      ? `طلب حذف حساب متحكم - ${identifier}`
      : `Mot7km Account Deletion Request - ${identifier}`
  )}&body=${encodeURIComponent(
    [
      `Account Email/Phone: ${identifier}`,
      businessName ? `Business/Store: ${businessName}` : '',
      reason ? `Reason: ${reason}` : '',
    ]
      .filter(Boolean)
      .join('\n')
  )}`;

  if (submitted) {
    return (
      <div className="rounded-3xl border border-(--lp-success-border) bg-(--lp-success-soft) p-6 text-center space-y-3">
        <CheckCircle2 className="mx-auto h-10 w-10 text-(--lp-success-ink)" />
        <h3 className="text-lg font-extrabold text-(--lp-ink)">
          {isRTL ? 'تم استلام طلب حذف الحساب' : 'Deletion Request Received'}
        </h3>
        <p className="text-sm text-(--lp-ink-secondary)">
          {isRTL
            ? 'سيتم التحقق من الملكية وحذف الحساب والبيانات المرتبطة به نهائياً خلال 30 يوماً كحد أقصى.'
            : 'We will verify ownership and permanently delete your account and associated data within 30 days.'}
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-(--lp-border) bg-(--lp-surface) p-6 sm:p-8 shadow-(--lp-shadow-card) space-y-5"
    >
      <div className="flex items-start gap-3 rounded-2xl border border-(--lp-warning-border) bg-(--lp-warning-soft) p-4 text-xs sm:text-sm text-(--lp-warning-ink)">
        <AlertTriangle size={18} className="shrink-0 mt-0.5" />
        <p className="font-medium leading-relaxed">
          {isRTL
            ? 'حذف الحساب إجراء نهائي لا يمكن التراجع عنه، وسيؤدي إلى إزالة المنيو الرقمي، المنتجات، والصور المرتبطة بمتجرك بعد التحقق.'
            : 'Account deletion is permanent and irreversible. Your digital menu, items, and store assets will be removed upon verification.'}
        </p>
      </div>

      <div>
        <label
          htmlFor="del-identifier"
          className="mb-1.5 block text-xs sm:text-sm font-bold text-(--lp-ink)"
        >
          {isRTL ? 'البريد الإلكتروني أو رقم الهاتف المسجل *' : 'Registered Email or Phone Number *'}
        </label>
        <input
          id="del-identifier"
          name="identifier"
          type="text"
          required
          dir="ltr"
          autoComplete="username"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder="owner@restaurant.com / +2010..."
          className="focus-ring w-full min-h-11 rounded-xl border border-(--lp-border-strong) bg-(--lp-bg-alt) px-3.5 py-2.5 text-base sm:text-sm text-(--lp-ink) placeholder:text-(--lp-ink-muted)"
        />
      </div>

      <div>
        <label
          htmlFor="del-business"
          className="mb-1.5 block text-xs sm:text-sm font-bold text-(--lp-ink)"
        >
          {isRTL ? 'اسم المطعم / معرف المنيو (اختياري)' : 'Restaurant Name / Menu Slug (optional)'}
        </label>
        <input
          id="del-business"
          name="organization"
          type="text"
          autoComplete="organization"
          value={businessName}
          onChange={(e) => setBusinessName(e.target.value)}
          placeholder={isRTL ? 'مثال: cafe-alnokhba' : 'e.g. elite-cafe'}
          className="focus-ring w-full min-h-11 rounded-xl border border-(--lp-border-strong) bg-(--lp-bg-alt) px-3.5 py-2.5 text-base sm:text-sm text-(--lp-ink) placeholder:text-(--lp-ink-muted)"
        />
      </div>

      <div>
        <label
          htmlFor="del-reason"
          className="mb-1.5 block text-xs sm:text-sm font-bold text-(--lp-ink)"
        >
          {isRTL ? 'سبب الحذف (اختياري)' : 'Reason for leaving (optional)'}
        </label>
        <textarea
          id="del-reason"
          name="reason"
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="focus-ring w-full rounded-xl border border-(--lp-border-strong) bg-(--lp-bg-alt) px-3.5 py-2.5 text-base sm:text-sm text-(--lp-ink)"
        />
      </div>

      <label
        htmlFor="del-confirm"
        className="flex items-start gap-2.5 text-xs sm:text-sm text-(--lp-ink-secondary) cursor-pointer"
      >
        <input
          id="del-confirm"
          type="checkbox"
          required
          checked={confirmed}
          onChange={(e) => setConfirmed(e.target.checked)}
          className="focus-ring mt-1 h-4 w-4 rounded accent-rose-600"
        />
        <span>
          {isRTL
            ? 'أقر برغبتي في حذف حسابي وجميع بيانات متجري المرتبطة بمنصة متحكم نهائياً.'
            : 'I confirm that I want to permanently delete my Mot7km account and all associated store data.'}
        </span>
      </label>

      {fallbackMailto && (
        <div
          role="alert"
          className="rounded-2xl border border-(--lp-danger-border) bg-(--lp-danger-soft) p-4 text-xs sm:text-sm text-(--lp-danger-ink) space-y-2.5"
        >
          <p className="font-medium">
            {isRTL
              ? 'تعذّر إرسال الطلب آلياً الآن. يمكنك إرسال طلب الحذف مباشرة عبر البريد الرسمي وسيتم التنفيذ خلال 30 يوماً:'
              : 'Automatic submission is temporarily unavailable. Send your deletion request directly via email for processing within 30 days:'}
          </p>
          <a
            href={mailtoHref}
            className="focus-ring inline-flex min-h-10 items-center gap-2 rounded-full bg-(--lp-ink-btn) px-4 text-xs font-bold text-(--lp-on-ink-btn)"
          >
            <Mail size={14} />
            <span>mot7km@gmail.com</span>
          </a>
        </div>
      )}

      <button
        type="submit"
        disabled={!identifier.trim() || !confirmed || submitting}
        className="focus-ring flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-rose-700 hover:bg-rose-800 px-6 text-sm font-bold text-white transition-colors cursor-pointer disabled:opacity-50"
      >
        <Trash2 size={16} />
        <span>
          {submitting
            ? isRTL
              ? 'جاري إرسال الطلب...'
              : 'Submitting request...'
            : isRTL
              ? 'تقديم طلب حذف الحساب'
              : 'Submit Account Deletion Request'}
        </span>
      </button>
    </form>
  );
}
