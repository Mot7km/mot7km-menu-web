'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Star } from 'lucide-react';

interface ReviewFormProps {
  /** Callback when review is submitted; return true to reset fields */
  onSubmit?: (data: { reviewer: string; rating: number; comment: string }) => Promise<boolean | void> | boolean | void;
  /** Initial reviewer name (optional) */
  initialName?: string;
  /** Whether the form is loading (e.g., during submission) */
  isLoading?: boolean;
  /** Optional inline submission error */
  errorMessage?: string | null;
}

export default function ReviewForm({
  onSubmit,
  initialName = '',
  isLoading = false,
  errorMessage = null,
}: ReviewFormProps) {
  const t = useTranslations();
  const isRTL = useLocale() === 'ar';

  const [reviewer, setReviewer] = useState(initialName);
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0 || comment.trim() === '') return;
    const result = await onSubmit?.({
      reviewer: reviewer.trim() || t('review.anonymous'),
      rating,
      comment,
    });
    if (result !== false) {
      setRating(0);
      setComment('');
      setReviewer(initialName);
    }
  };

  const isFormValid = rating > 0 && comment.trim().length >= 3;

  return (
    <form
      onSubmit={handleSubmit}
      className="group flex flex-col gap-4 p-4 sm:p-5 w-full
        bg-(--color-surface)
        border border-(--color-border)
        rounded-xl
        transition-all duration-300 ease-out
        hover:border-(--color-primary)/40"
      style={{ boxShadow: 'var(--shadow-xs)' }}
      onMouseEnter={(e) => { e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.boxShadow = 'var(--shadow-xs)'; }}
    >
      <h3 className="font-api font-bold text-lg text-(--color-text-primary)">
        {t('review.writeReview')}
      </h3>

      {/* Name field */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="reviewer-name" className="text-sm font-medium text-(--color-text-secondary)">
          {t('review.name')} <span className="text-(--color-text-muted)">({t('review.optional')})</span>
        </label>
        <input
          id="reviewer-name"
          type="text"
          value={reviewer}
          onChange={(e) => setReviewer(e.target.value)}
          placeholder={t('review.namePlaceholder')}
          className="w-full px-4 py-2.5 rounded-lg
            bg-(--color-surface-subtle)
            border border-(--color-border)
            text-(--color-text-primary)
            placeholder:text-(--color-text-muted)/70
            focus:outline-none focus:ring-2 focus:ring-(--color-primary)/40
            transition-all duration-200"
        />
      </div>

      {/* Rating stars */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-(--color-text-secondary)">
          {t('review.rating')} <span className="text-(--color-danger)">*</span>
        </label>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => {
            const isFilled = (hoveredRating || rating) >= star;
            return (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
                className="focus-ring p-1.5 min-w-11 min-h-11 inline-flex items-center justify-center rounded-full transition-transform hover:scale-110 active:scale-90 cursor-pointer"
                aria-label={isRTL ? `${star} من 5 نجوم` : `${star} out of 5 stars`}
              >
                <Star
                  size={28}
                  className={`transition-colors duration-200 ${
                    isFilled
                      ? 'fill-(--color-warning) text-(--color-warning)'
                      : 'fill-transparent text-(--color-border)'
                  }`}
                  strokeWidth={1.5}
                />
              </button>
            );
          })}
          <span className="ms-2 text-sm font-medium text-(--color-text-muted) tabular-nums">
            {rating > 0 ? `${rating} / 5` : ''}
          </span>
        </div>
      </div>

      {/* Comment textarea */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="review-comment" className="text-sm font-medium text-(--color-text-secondary)">
          {t('review.comment')} <span className="text-(--color-danger)">*</span>
        </label>
        <textarea
          id="review-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={t('review.commentPlaceholder')}
          rows={4}
          className="w-full px-4 py-2.5 rounded-lg
            bg-(--color-surface-subtle)
            border border-(--color-border)
            text-(--color-text-primary)
            placeholder:text-(--color-text-muted)/70
            focus:outline-none focus:ring-2 focus:ring-(--color-primary)/40
            resize-y min-h-25
            transition-all duration-200"
        />
        <div className="flex justify-between text-xs text-(--color-text-muted)">
          <span>{comment.length} / 500</span>
          {comment.length > 0 && comment.length < 3 && (
            <span className="text-(--color-danger)">{t('review.tooShort')}</span>
          )}
        </div>
      </div>

      {errorMessage && (
        <p role="alert" className="text-xs font-semibold text-(--color-danger)">
          {errorMessage}
        </p>
      )}

      {/* Submit button */}
      <button
        type="submit"
        disabled={!isFormValid || isLoading}
        className="focus-ring mt-2 w-full min-h-12 py-3 rounded-xl
          bg-(--color-primary) hover:bg-(--color-primary-dark)
          text-(--color-text-on-primary) font-bold text-base
          shadow-(--shadow-glow)
          active:scale-[0.99]
          transition-[background-color,transform] duration-200
          disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        {isLoading ? t('review.submitting') : t('review.submit')}
      </button>
    </form>
  );
}