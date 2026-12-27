'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Review } from '@/data/menu';
import ReviewCard from '@/components/features/ReviewCard';
import ReviewForm from '@/components/features/WriteReview';
import { ViewMoreButton, ThatsIt } from '@/components/ui/ViewMore';

interface ReviewSectionProps {
  title?: string;
  reviews: Review[];
  initialCount?: number;
  loadMoreCount?: number;
  /** Optional: callback to notify parent of new review (e.g., for API updates) */
  onNewReview?: (review: Review) => void;
  /** Optional: async handler for posting review to the API */
  onAsyncReviewSubmit?: (data: { reviewer: string; rating: number; comment: string }) => Promise<Review | null | boolean>;
}

export default function ReviewSection({
  title,
  reviews: initialReviews,
  initialCount = 1,
  loadMoreCount = 1,
  onNewReview,
  onAsyncReviewSubmit,
}: ReviewSectionProps) {
  const t = useTranslations();
  const isRTL = useLocale() === 'ar';
  const [submittedReviews, setSubmittedReviews] = useState<Review[]>([]);
  const [prevInitialReviews, setPrevInitialReviews] = useState(initialReviews);
  const [visibleCount, setVisibleCount] = useState(initialCount);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (initialReviews !== prevInitialReviews) {
    setPrevInitialReviews(initialReviews);
    setVisibleCount(initialCount);
  }

  const localReviews = [...submittedReviews, ...initialReviews];
  const hasMore = visibleCount < localReviews.length;
  const visibleItems = localReviews.slice(0, visibleCount);

  const handleLoadMore = () => {
    setVisibleCount(Math.min(visibleCount + loadMoreCount, localReviews.length));
  };

  const handleReviewSubmit = async (data: { reviewer: string; rating: number; comment: string }) => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      if (onAsyncReviewSubmit) {
        const result = await onAsyncReviewSubmit(data);
        if (result && typeof result === 'object') {
          setSubmittedReviews((prev) => [result, ...prev]);
          onNewReview?.(result);
          return true;
        } else if (result !== false) {
          const fallbackReview: Review = {
            reviewer: data.reviewer || 'Anonymous',
            rating: data.rating,
            comment: data.comment,
            date: new Date().toISOString(),
          };
          setSubmittedReviews((prev) => [fallbackReview, ...prev]);
          onNewReview?.(fallbackReview);
          return true;
        }
        setSubmitError(
          isRTL
            ? 'تعذّر إرسال التقييم حالياً، يرجى المحاولة مرة أخرى.'
            : 'Could not submit your review right now. Please try again.'
        );
        return false;
      } else {
        const newReview: Review = {
          reviewer: data.reviewer || 'Anonymous',
          rating: data.rating,
          comment: data.comment,
          date: new Date().toISOString(),
        };
        setSubmittedReviews((prev) => [newReview, ...prev]);
        onNewReview?.(newReview);
        return true;
      }
    } catch {
      setSubmitError(
        isRTL
          ? 'تعذّر إرسال التقييم حالياً، يرجى المحاولة مرة أخرى.'
          : 'Could not submit your review right now. Please try again.'
      );
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const avgRating = localReviews.length
    ? (localReviews.reduce((sum, r) => sum + r.rating, 0) / localReviews.length).toFixed(1)
    : null;
  const avgNum = avgRating ? parseFloat(avgRating) : 0;
  const filledStars = Math.round(avgNum);

  const sectionTitle = title || t('reviews.title');
  const showEmptyState = localReviews.length === 0;

  return (
    <section className="flex flex-col gap-5 w-full max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-row items-center justify-between gap-2 sm:gap-4 border-b border-(--color-divider) pb-3">
        <h2
          className="accent-line font-bold text-base sm:text-xl md:text-2xl leading-6 sm:leading-8 text-(--color-text-primary) truncate min-w-0 flex-1"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {sectionTitle}
        </h2>

        {/* Rating summary – only show if there are reviews */}
        {!showEmptyState && (
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 px-3 py-1.5 rounded-full bg-(--color-warning)/8 border border-(--color-warning)/15">
            <span
              className="font-extrabold text-lg sm:text-xl md:text-2xl text-(--color-warning-dark)"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {avgRating}
            </span>

            {/* Mobile: single star */}
            <div className="flex items-center gap-0.5 sm:hidden">
              <svg
                width={14}
                height={13}
                viewBox="0 0 20 20"
                className="text-(--color-warning) min-w-3 min-h-3"
                fill="var(--color-warning)"
              >
                <path
                  d="M10 0L12.653 6.202L19.511 6.955L14.232 11.872L15.706 18.798L10 15.6L4.294 18.798L5.768 11.872L0.489 6.955L7.347 6.202L10 0Z"
                  fill="currentColor"
                />
              </svg>
            </div>

            {/* Desktop: all 5 stars */}
            <div className="hidden sm:flex items-center gap-0.5">
              {Array.from({ length: 5 }, (_, i) => (
                <svg
                  key={i}
                  width={14}
                  height={13}
                  viewBox="0 0 20 20"
                  className="sm:w-4 sm:h-4 text-(--color-warning) min-w-3 min-h-3"
                  fill={i < filledStars ? 'var(--color-warning)' : 'var(--color-border)'}
                >
                  <path
                    d="M10 0L12.653 6.202L19.511 6.955L14.232 11.872L15.706 18.798L10 15.6L4.294 18.798L5.768 11.872L0.489 6.955L7.347 6.202L10 0Z"
                    fill="currentColor"
                  />
                </svg>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Review Form */}
      <div className="w-full">
        <ReviewForm
          onSubmit={handleReviewSubmit}
          initialName=""
          isLoading={isSubmitting}
          errorMessage={submitError}
        />
      </div>

      {/* Empty state or list */}
      {showEmptyState ? (
        <div className="flex flex-col items-center justify-center py-8 text-(--color-text-muted)">
          <p className="text-sm">{t('reviews.empty') || 'No reviews yet – be the first!'}</p>
        </div>
      ) : (
        <>
          {/* Reviews */}
          <div className="flex flex-col gap-3 w-full">
            {visibleItems.map((review, index) => (
              <div
                key={review.reviewer + review.date}
                className="w-full animate-fade-in-up"
                style={{ animationDelay: `${index * 0.08}s` }}
              >
                <ReviewCard review={review} />
              </div>
            ))}
          </div>

          {/* View More / ThatsIt */}
          <div className="flex flex-col items-center gap-3 pt-1">
            <ViewMoreButton
              onClick={handleLoadMore}
              hasMore={hasMore}
              label={t('reviews.viewMore')}
              variant={1}
            />
            {!hasMore && localReviews.length > 0 && <ThatsIt />}
          </div>
        </>
      )}
    </section>
  );
}