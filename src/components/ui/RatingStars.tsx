import React from 'react';
import { Star } from 'lucide-react';

interface RatingStarsProps {
  rating: number;
  reviewCount?: number;
  className?: string;
}

export const RatingStars: React.FC<RatingStarsProps> = ({
  rating,
  reviewCount,
  className = '',
}) => {
  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <div className="flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = rating >= star - 0.25;
          return (
            <Star
              key={star}
              className={`h-3.5 w-3.5 ${
                filled
                  ? 'fill-[var(--color-accent)] text-[var(--color-accent)]'
                  : 'fill-transparent text-[var(--color-border-strong)]'
              }`}
            />
          );
        })}
      </div>
      <span className="font-mono text-xs font-medium text-[var(--color-ink-primary)] tabular-nums">
        {rating.toFixed(1)}
      </span>
      {typeof reviewCount === 'number' && (
        <span className="font-mono text-[11px] text-[var(--color-ink-muted)] tabular-nums">
          ({reviewCount})
        </span>
      )}
    </div>
  );
};
