import React, { useEffect, useState } from 'react';
import { CheckCircle2, MessageSquarePlus, Star } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { api } from '../../services/api';
import { Product, ProductReview } from '../../types/store';
import { Button } from './Button';
import { RatingStars } from './RatingStars';

interface ProductReviewsPanelProps {
  product: Product;
}

export const ProductReviewsPanel: React.FC<ProductReviewsPanelProps> = ({
  product,
}) => {
  const { submitProductReview } = useStore();
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);

  const [authorName, setAuthorName] = useState('');
  const [authorRole, setAuthorRole] = useState('');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSubmittedNotice(false);
    setFormOpen(false);
    api
      .getProductReviews(product.id)
      .then((res) => {
        if (active) setReviews(res.reviews);
      })
      .catch(() => {
        if (active) setReviews([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [product.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !title.trim() || !comment.trim()) {
      setError('Please enter your name, review headline, and comment.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await submitProductReview(product.id, {
        authorName,
        authorRole,
        rating,
        title,
        comment,
      });
      setReviews(res.reviews);
      setAuthorName('');
      setAuthorRole('');
      setRating(5);
      setTitle('');
      setComment('');
      setFormOpen(false);
      setSubmittedNotice(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save review right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Rating Summary Card */}
      <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-ink-muted)]">
            Overall Rating
          </p>
          <div className="mt-1 flex items-center gap-3">
            <span className="font-display text-3xl font-bold text-[var(--color-ink-primary)] tabular-nums">
              {product.rating.toFixed(1)}
            </span>
            <div>
              <RatingStars rating={product.rating} />
              <p className="text-xs text-[var(--color-ink-muted)] mt-0.5">
                Based on {product.reviewCount} ratings
              </p>
            </div>
          </div>
        </div>

        <Button
          variant={formOpen ? 'secondary' : 'outline'}
          size="sm"
          leftIcon={<MessageSquarePlus className="h-3.5 w-3.5" />}
          onClick={() => {
            setFormOpen((prev) => !prev);
            setSubmittedNotice(false);
          }}
        >
          {formOpen ? 'Cancel Review' : 'Write a Review'}
        </Button>
      </div>

      {submittedNotice && (
        <div className="rounded-[var(--radius-sm)] border border-[var(--color-success)]/30 bg-[var(--color-success-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--color-success)] flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Review saved! Thank you for sharing your studio feedback.</span>
        </div>
      )}

      {/* Write a Review Form */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] p-4 space-y-3 animate-fade-slide-up"
        >
          {error && (
            <p className="rounded-[var(--radius-xs)] bg-[var(--color-accent-soft)] px-3 py-2 text-xs text-[var(--color-accent-hover)]">
              {error}
            </p>
          )}

          <div>
            <span className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1.5">
              Your Rating
            </span>
            <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} out of 5`}
                  className="p-1 cursor-pointer hover:scale-110 transition-transform"
                >
                  <Star
                    className={`h-5 w-5 ${
                      star <= rating
                        ? 'fill-[var(--color-accent)] text-[var(--color-accent)]'
                        : 'fill-transparent text-[var(--color-border-strong)]'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              aria-label="Reviewer name"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Your Name *"
              className="h-9 w-full rounded-[var(--radius-xs)] border border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] px-3 text-xs focus:border-[var(--color-accent)] focus:outline-none"
            />
            <input
              type="text"
              aria-label="Reviewer role or city"
              value={authorRole}
              onChange={(e) => setAuthorRole(e.target.value)}
              placeholder="Role / City (Optional)"
              className="h-9 w-full rounded-[var(--radius-xs)] border border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] px-3 text-xs focus:border-[var(--color-accent)] focus:outline-none"
            />
          </div>

          <input
            type="text"
            required
            aria-label="Review headline"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Review headline *"
            className="h-9 w-full rounded-[var(--radius-xs)] border border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] px-3 text-xs focus:border-[var(--color-accent)] focus:outline-none"
          />

          <textarea
            rows={3}
            required
            aria-label="Review comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share build quality, sound, or daily carry impressions *"
            className="w-full rounded-[var(--radius-xs)] border border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] p-2.5 text-xs focus:border-[var(--color-accent)] focus:outline-none"
          />

          <Button type="submit" variant="primary" size="sm" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Review'}
          </Button>
        </form>
      )}

      {/* Review List */}
      {loading ? (
        <p className="text-xs text-[var(--color-ink-muted)] py-4">
          Loading verified reviews...
        </p>
      ) : reviews.length === 0 ? (
        <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 text-center text-xs text-[var(--color-ink-secondary)]">
          Be the first to review {product.name}.
        </div>
      ) : (
        <ul className="space-y-3">
          {reviews.map((rev) => (
            <li
              key={rev.id}
              className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-4 space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <RatingStars rating={rev.rating} />
                <span className="font-mono text-[10px] text-[var(--color-ink-muted)]">
                  {new Date(rev.createdAt).toLocaleDateString()}
                </span>
              </div>
              <h4 className="font-display text-sm font-semibold text-[var(--color-ink-primary)]">
                {rev.title}
              </h4>
              <p className="text-xs text-[var(--color-ink-secondary)] leading-relaxed">
                {rev.comment}
              </p>
              <p className="pt-1 font-mono text-[11px] text-[var(--color-ink-muted)]">
                {rev.authorName}
                {rev.authorRole ? ` · ${rev.authorRole}` : ''}
                {rev.verifiedPurchase ? ' · Verified Owner' : ''}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
