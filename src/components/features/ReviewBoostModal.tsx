'use client';

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Star, X, ExternalLink, Send, CheckCircle2, MessageSquareHeart } from 'lucide-react';
import { useLocale } from 'next-intl';
import { useStore } from '@/store/storeHooks';
import { submitMenuFeedback, trackMenuEvent } from '@/lib/analytics';
import { useUrlSearchParam } from '@/hooks/useClientSnapshot';

interface ReviewBoostModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ReviewBoostModal({ isOpen, onClose }: ReviewBoostModalProps) {
  const locale = useLocale();
  const isRTL = locale === 'ar';

  const {
    tenantId,
    businessName,
    displayBusinessName,
    googleMapsReviewUrl,
    currentBranch,
  } = useStore();

  const [rating, setRating] = useState<number>(0);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [showDirectFeedbackOnHigh, setShowDirectFeedbackOnHigh] = useState(false);
  const [comment, setComment] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const tableNumber = useUrlSearchParam('table');
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const dialog = dialogRef.current;
    dialog?.querySelector<HTMLElement>('button')?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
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
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const brandName = displayBusinessName || businessName;
  const activeRating = hoveredRating || rating;
  const isHighRating = rating >= 4;
  const isLowRating = rating >= 1 && rating <= 3;

  const handleGoogleClick = () => {
    trackMenuEvent(tenantId || businessName, {
      eventType: 'review_google_click',
      businessName,
      rating: rating || undefined,
      clickedGoogleLink: true,
      branchId: currentBranch?.id ?? undefined,
      tableNumber: tableNumber ?? undefined,
    });
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1 || comment.trim().length < 2) {
      setErrorMsg(
        isRTL
          ? 'يرجى كتابة ملاحظتك لمساعدتنا في التحسين'
          : 'Please enter your feedback so we can improve'
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    const ok = await submitMenuFeedback(tenantId || businessName, {
      rating,
      comment: comment.trim(),
      customerName: customerName.trim() || undefined,
      customerPhone: customerPhone.trim() || undefined,
      branchId: currentBranch?.id ?? undefined,
      tableNumber: tableNumber ?? undefined,
      clickedGoogleLink: false,
    });

    setSubmitting(false);

    if (ok) {
      setSubmitted(true);
    } else {
      setErrorMsg(
        isRTL
          ? 'تعذّر إرسال الملاحظة حالياً، يرجى المحاولة لاحقاً.'
          : 'Unable to send feedback right now. Please try again.'
      );
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-100 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-boost-title"
        className="relative z-10 w-full sm:max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain rounded-t-4xl sm:rounded-3xl border border-(--color-border) bg-(--color-surface) p-6 shadow-2xl"
        style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom, 0px))' }}
      >
        <div className="flex items-start justify-between gap-3 mb-5">
          <div>
            <h3 id="review-boost-title" className="text-lg sm:text-xl font-bold text-(--color-text-primary)">
              {isRTL ? `قيّم تجربتك في ${brandName}` : `Rate your experience at ${brandName}`}
            </h3>
            <p className="text-xs text-(--color-text-secondary) mt-1">
              {isRTL ? 'رأيك يهمنا لتقديم خدمة أفضل دائماً' : 'Your opinion helps us serve you better'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isRTL ? 'إغلاق' : 'Close'}
            className="focus-ring h-10 w-10 rounded-full bg-(--color-surface-subtle) flex items-center justify-center text-(--color-text-secondary) hover:text-(--color-text-primary) cursor-pointer shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {submitted ? (
          <div className="py-6 text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
              <CheckCircle2 size={28} />
            </div>
            <h4 className="text-lg font-bold text-(--color-text-primary)">
              {isRTL ? 'شكراً لتواصلك معنا!' : 'Thank you for your feedback!'}
            </h4>
            <p className="text-xs sm:text-sm text-(--color-text-secondary)">
              {isRTL
                ? 'تم إرسال ملاحظتك مباشرة إلى إدارة المطعم للمراجعة والمتابعة.'
                : 'Your note has been sent directly to restaurant management.'}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-6 py-2.5 rounded-xl bg-(--color-primary) text-(--color-on-primary) font-bold text-sm cursor-pointer"
            >
              {isRTL ? 'إغلاق' : 'Close'}
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {/* 1-5 Star Selector */}
            <div className="flex flex-col items-center gap-2 py-2">
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => {
                  const filled = activeRating >= star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => {
                        setRating(star);
                        setShowDirectFeedbackOnHigh(false);
                        setErrorMsg(null);
                      }}
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                      aria-label={`${star} ${isRTL ? 'نجوم' : 'stars'}`}
                      className="p-1.5 transition-transform hover:scale-115 active:scale-95 cursor-pointer"
                    >
                      <Star
                        size={34}
                        className={`transition-colors ${
                          filled
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-transparent text-(--color-border-strong)'
                        }`}
                        strokeWidth={1.6}
                      />
                    </button>
                  );
                })}
              </div>
              {rating > 0 && (
                <span className="text-xs font-bold text-(--color-text-secondary)">
                  {rating} / 5
                </span>
              )}
            </div>

            {/* 4-5 Stars Flow */}
            {isHighRating && !showDirectFeedbackOnHigh && (
              <div className="space-y-3 text-center">
                <p className="text-sm font-semibold text-(--color-text-primary)">
                  {isRTL
                    ? 'سعدنا بتجربتك الرائعة! شارك تقييمك ليستفيد الآخرون'
                    : 'Glad you enjoyed it! Share your rating with others'}
                </p>

                {googleMapsReviewUrl ? (
                  <a
                    href={googleMapsReviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleGoogleClick}
                    className="focus-ring w-full min-h-12 py-3.5 px-4 rounded-2xl bg-(--color-primary) hover:bg-(--color-primary-dark) text-(--color-on-primary) font-bold text-sm sm:text-base shadow-md hover:shadow-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <Star size={16} className="fill-current" />
                    <span>
                      {isRTL ? 'قيّمنا على Google Maps' : 'Rate us on Google Maps'}
                    </span>
                    <ExternalLink size={15} />
                  </a>
                ) : null}

                <button
                  type="button"
                  onClick={() => setShowDirectFeedbackOnHigh(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-(--color-text-secondary) hover:text-(--color-primary) underline underline-offset-4 cursor-pointer"
                >
                  <MessageSquareHeart size={13} />
                  <span>
                    {isRTL ? 'أرسل ملاحظة مباشرة للإدارة' : 'Send direct feedback to management'}
                  </span>
                </button>
              </div>
            )}

            {/* 1-3 Stars Flow OR Direct Feedback Form when chosen on 4-5 */}
            {(isLowRating || (isHighRating && showDirectFeedbackOnHigh) || (isHighRating && !googleMapsReviewUrl)) && (
              <form onSubmit={handleFeedbackSubmit} className="space-y-3.5">
                <div className="rounded-2xl bg-(--color-surface-subtle) p-3 text-center">
                  <p className="text-xs sm:text-sm font-bold text-(--color-text-primary)">
                    {isLowRating
                      ? isRTL
                        ? 'ساعدنا نتحسن — أخبر صاحب المطعم فوراً'
                        : 'Help us improve — tell the owner right away'
                      : isRTL
                        ? 'أرسل ملاحظتك مباشرة لإدارة المطعم'
                        : 'Send your note directly to management'}
                  </p>
                </div>

                <div>
                  <label htmlFor="rb-comment" className="block text-xs font-semibold text-(--color-text-secondary) mb-1">
                    {isRTL ? 'تفاصيل الملاحظة / الشكوى *' : 'Your feedback *'}
                  </label>
                  <textarea
                    id="rb-comment"
                    name="comment"
                    rows={3}
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder={
                      isRTL
                        ? 'أخبرنا بما حدث حتى نتمكن من تحسين تجربتك...'
                        : 'Let us know what happened so we can make it right...'
                    }
                    className="focus-ring w-full rounded-xl border border-(--color-border) bg-(--color-surface-subtle) px-3 py-2 text-base sm:text-sm text-(--color-text-primary)"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="rb-name" className="sr-only">
                      {isRTL ? 'الاسم (اختياري)' : 'Your name (optional)'}
                    </label>
                    <input
                      id="rb-name"
                      name="name"
                      autoComplete="name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={isRTL ? 'الاسم (اختياري)' : 'Your name (optional)'}
                      className="focus-ring w-full min-h-11 rounded-xl border border-(--color-border) bg-(--color-surface-subtle) px-3 py-2 text-base sm:text-sm text-(--color-text-primary)"
                    />
                  </div>
                  <div>
                    <label htmlFor="rb-phone" className="sr-only">
                      {isRTL ? 'الموبايل للتواصل (اختياري)' : 'Phone for follow-up (optional)'}
                    </label>
                    <input
                      id="rb-phone"
                      name="tel"
                      autoComplete="tel"
                      type="tel"
                      dir="ltr"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder={isRTL ? 'الموبايل للتواصل (اختياري)' : 'Phone for follow-up (optional)'}
                      className="focus-ring w-full min-h-11 rounded-xl border border-(--color-border) bg-(--color-surface-subtle) px-3 py-2 text-base sm:text-sm text-(--color-text-primary)"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-xs font-semibold text-(--color-danger)">{errorMsg}</p>
                )}

                <button
                  type="submit"
                  disabled={submitting || comment.trim().length < 2}
                  className="w-full py-3 rounded-xl bg-(--color-primary) text-(--color-on-primary) font-bold text-sm flex items-center justify-center gap-2 shadow-sm hover:brightness-105 cursor-pointer disabled:opacity-50"
                >
                  <Send size={15} />
                  <span>
                    {submitting
                      ? isRTL
                        ? 'جاري الإرسال...'
                        : 'Sending...'
                      : isRTL
                        ? 'إرسال للإدارة الآن'
                        : 'Send to Management'}
                  </span>
                </button>

                {/* Non-gated Google Review secondary link (Google policy compliant) */}
                {isLowRating && googleMapsReviewUrl && (
                  <div className="pt-2 text-center border-t border-(--color-border)/50">
                    <a
                      href={googleMapsReviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={handleGoogleClick}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-(--color-text-muted) hover:text-(--color-text-primary) underline underline-offset-4"
                    >
                      <span>
                        {isRTL
                          ? 'أو يمكنك ترك تقييم على Google'
                          : 'Or you can leave a review on Google'}
                      </span>
                      <ExternalLink size={11} />
                    </a>
                  </div>
                )}
              </form>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
