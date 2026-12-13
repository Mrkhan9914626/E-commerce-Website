import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';
import * as api from '../services/api';

const STAR_LABELS = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

const Review = () => {
  const [customerName, setCustomerName] = useState('');
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      setError('Please select a rating');
      return;
    }
    if (!customerName.trim()) {
      setError('Please enter your name');
      return;
    }
    if (!content.trim()) {
      setError('Please write your review');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await api.submitReview({
        customer_name: customerName.trim(),
        rating,
        title: title.trim() || undefined,
        content: content.trim(),
      });
      setSubmitted(true);
    } catch (err) {
      if (err instanceof api.ApiError) {
        setError(err.message);
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center border border-gold-soft/40 bg-gold-soft/10 rounded-sharp">
          <span className="text-2xl text-gold">✓</span>
        </div>
        <h1 className="mb-3 font-display text-display-2 font-semibold text-cream">
          Thank You!
        </h1>
        <p className="mb-2 text-base text-muted leading-relaxed">
          Your review has been submitted and is awaiting moderation.
        </p>
        <p className="mb-8 text-sm text-muted/70">
          It will appear on our site once approved.
        </p>
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => {
              setSubmitted(false);
              setCustomerName('');
              setRating(0);
              setTitle('');
              setContent('');
            }}
            className="btn-secondary py-3 px-6 text-xs"
          >
            Write Another
          </button>
          <Link to="/" className="btn-primary py-3 px-6 text-xs inline-block">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-10 flex items-center gap-2 text-sm font-body text-muted">
        <Link to="/" className="hover:text-gold transition-colors uppercase tracking-wider text-xs font-medium">
          Home
        </Link>
        <span className="text-gold-soft mx-1">/</span>
        <span className="text-cream">Write a Review</span>
      </nav>

      <div className="border border-gold-soft/15 bg-ink-raised p-8 md:p-12 rounded-sharp">
        <div className="mb-8 text-center">
          <p className="mb-1 text-xs font-body font-medium uppercase tracking-wider text-gold-soft">
            Share Your Experience
          </p>
          <h1 className="font-display text-display-2 font-semibold text-cream">
            Write a Review
          </h1>
          <div className="mx-auto mt-4 h-px w-12 bg-gold-soft/40" aria-hidden="true" />
          <p className="mt-4 text-sm text-muted leading-relaxed max-w-md mx-auto">
            Loved a fragrance? Let others know. Your review will be published once approved.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Rating */}
          <div>
            <span
              id="rating-label"
              className="mb-2 block text-xs font-body font-medium uppercase tracking-wider text-cream/80"
            >
              Your Rating <span className="text-gold">*</span>
            </span>
            <div className="flex gap-1" role="radiogroup" aria-labelledby="rating-label">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-0.5 transition-transform duration-150 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ink-raised rounded-sharp"
                  aria-label={`${star} star${star > 1 ? 's' : ''}`}
                >
                  <svg
                    className={`h-7 w-7 ${
                      star <= (hoverRating || rating)
                        ? 'text-gold'
                        : 'text-gold-soft/30'
                    }`}
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                </button>
              ))}
              {hoverRating > 0 && (
                <span className="ml-2 self-center text-xs font-body text-muted">
                  {STAR_LABELS[hoverRating]}
                </span>
              )}
            </div>
          </div>

          {/* Name */}
          <div>
            <label htmlFor="name" className="mb-2 block text-xs font-body font-medium uppercase tracking-wider text-cream/80">
              Your Name <span className="text-gold">*</span>
            </label>
            <input
              id="name"
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Ahmed Khan"
              className="input-field"
              maxLength={100}
            />
          </div>

          {/* Title */}
          <div>
            <label htmlFor="title" className="mb-2 block text-xs font-body font-medium uppercase tracking-wider text-cream/80">
              Review Title <span className="text-gold-soft/50">(optional)</span>
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Absolutely exquisite"
              className="input-field"
              maxLength={200}
            />
          </div>

          {/* Content */}
          <div>
            <label htmlFor="content" className="mb-2 block text-xs font-body font-medium uppercase tracking-wider text-cream/80">
              Your Review <span className="text-gold">*</span>
            </label>
            <textarea
              id="content"
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Tell others about your experience..."
              className="input-field resize-y min-h-[120px]"
              maxLength={2000}
            />
            <p className="mt-1.5 text-right text-xs text-muted/60">
              {content.length}/2000
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="border border-red-800 bg-red-900/20 px-4 py-3 rounded-sharp">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* Submit */}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={submitting}
            className="w-full"
          >
            Submit Review
          </Button>

          <p className="text-center text-xs text-muted/50">
            Your review will be reviewed before being published.
          </p>
        </form>
      </div>
    </div>
  );
};

export default Review;
