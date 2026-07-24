import type { ReviewResponse } from '../../services/api';

interface ReviewCardProps {
  review: ReviewResponse;
}

const Stars = ({ rating }: { rating: number }) => (
  <div className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((star) => (
      <svg
        key={star}
        className={`h-3.5 w-3.5 ${
          star <= rating ? 'text-gold' : 'text-gold-soft/30'
        }`}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    ))}
  </div>
);

const ReviewCard = ({ review }: ReviewCardProps) => {
  return (
    <div className="group relative flex flex-col border border-gold-soft/15 bg-ink p-8 transition-all duration-500 hover:border-gold-soft/35 rounded-sharp">
      {/* Top row: stars + quote mark */}
      <div className="mb-4 flex items-start justify-between">
        <Stars rating={review.rating} />
        <span
          className="font-display text-3xl leading-none text-gold-soft/20 transition-colors duration-500 group-hover:text-gold-soft/40"
          aria-hidden="true"
        >
          "
        </span>
      </div>

      {/* Quote / title */}
      {review.title && (
        <h3 className="mb-2 font-display text-base font-semibold text-cream tracking-display">
          {review.title}
        </h3>
      )}

      {/* Content */}
      <p className="flex-1 text-sm leading-relaxed text-muted">
        "{review.content}"
      </p>

      {/* Attribution */}
      <div className="mt-6 flex items-center gap-2.5 border-t border-gold-soft/10 pt-4">
        <div className="flex h-8 w-8 items-center justify-center border border-gold-soft/20 bg-gold-soft/[0.04] rounded-sharp">
          <span className="text-xs font-display font-semibold text-gold">
            {review.customer_name
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </span>
        </div>
        <span className="text-xs font-body font-medium uppercase tracking-wider text-gold-soft">
          {review.customer_name}
        </span>
      </div>
    </div>
  );
};

export default ReviewCard;
