'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import StarRating from '@/components/StarRating';
import { MAX_COMMENT_LENGTH, type ProductReview, type ReviewAccess } from '@/types/review';

interface ReviewsSectionProps {
  productId: string;
  rating: number;
  reviewCount: number;
  reviews: ProductReview[];
  access: ReviewAccess;
  ownReview: { rating: number; comment: string | null } | null;
}

// Fixed locale and time zone so the server and browser render the same text.
const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

export default function ReviewsSection({
  productId,
  rating,
  reviewCount,
  reviews,
  access,
  ownReview,
}: ReviewsSectionProps) {
  return (
    <section id="reviews" className="mb-20 scroll-mt-28">
      <div className="flex items-center gap-3 mb-8">
        <div className="section-heading-bar" />
        <h2 className="section-title">Customer Reviews</h2>
        {reviewCount > 0 && <StarRating rating={rating} reviews={reviewCount} />}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-10">
        <div>
          {access === 'allowed' && <ReviewForm productId={productId} ownReview={ownReview} />}
          {access === 'signed-out' && (
            <div className="border border-gray-200 rounded-lg p-5 text-sm text-gray-600">
              <p className="mb-4">Bought this product? Sign in to leave a review.</p>
              <Link href="/login" className="btn-primary inline-block">Sign In</Link>
            </div>
          )}
          {access === 'not-purchased' && (
            <p className="border border-gray-200 rounded-lg p-5 text-sm text-gray-600">
              Only customers who bought this product can review it.
            </p>
          )}
        </div>

        {reviews.length === 0 ? (
          <p className="text-gray-500 text-sm">No reviews yet.</p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {reviews.map((review) => (
              <li key={review.id} className="py-5 first:pt-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-2">
                  <span className="font-medium text-sm">{review.author}</span>
                  <span className="text-sm leading-none" role="img" aria-label={`Rated ${review.rating} out of 5`}>
                    <span className="text-yellow-400">{'★'.repeat(review.rating)}</span>
                    <span className="text-gray-300">{'★'.repeat(5 - review.rating)}</span>
                  </span>
                  <span className="text-xs text-gray-500">{formatDate(review.date)}</span>
                </div>
                {review.comment && (
                  <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line break-words">
                    {review.comment}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function ReviewForm({
  productId,
  ownReview,
}: Pick<ReviewsSectionProps, 'productId' | 'ownReview'>) {
  const router = useRouter();
  const [rating, setRating] = useState(ownReview?.rating ?? 0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState(ownReview?.comment ?? '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      setMessage({ ok: false, text: 'Please choose a star rating.' });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, rating, comment }),
      });
      if (res.ok) {
        setMessage({ ok: true, text: 'Thank you! Your review has been saved.' });
        router.refresh();
      } else {
        const data = await res.json().catch(() => null);
        setMessage({ ok: false, text: data?.error ?? 'Could not save your review. Please try again.' });
      }
    } catch {
      setMessage({ ok: false, text: 'Could not reach the server. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="border border-gray-200 rounded-lg p-5">
      <fieldset className="mb-4">
        <legend className="font-medium text-sm mb-1">
          {ownReview ? 'Update your review' : 'Write a review'}
        </legend>
        <div className="flex" onMouseLeave={() => setHovered(0)}>
          {[1, 2, 3, 4, 5].map((star) => (
            <label
              key={star}
              onMouseEnter={() => setHovered(star)}
              className={`cursor-pointer text-3xl leading-none pr-1 py-1 rounded has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary ${
                star <= (hovered || rating) ? 'text-yellow-400' : 'text-gray-300'
              }`}
            >
              <input
                type="radio"
                name="rating"
                value={star}
                checked={rating === star}
                onChange={() => setRating(star)}
                className="sr-only"
              />
              <span aria-hidden="true">★</span>
              <span className="sr-only">{star === 1 ? '1 star' : `${star} stars`}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label htmlFor="review-comment" className="block font-medium text-sm mb-1">
        Comment <span className="font-normal text-gray-500">(optional)</span>
      </label>
      <textarea
        id="review-comment"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        maxLength={MAX_COMMENT_LENGTH}
        rows={4}
        className="w-full border border-gray-200 rounded-lg p-3 text-sm outline-none focus:border-primary mb-4"
      />

      <button type="submit" disabled={saving} className="btn-primary w-full disabled:opacity-60">
        {saving ? 'Saving...' : ownReview ? 'Update Review' : 'Submit Review'}
      </button>
      <p role="status" className={`text-sm mt-3 empty:hidden ${message?.ok ? 'text-green-600' : 'text-red-600'}`}>
        {message?.text}
      </p>
    </form>
  );
}
