import { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import * as api from '../../services/api';
import { ApiError } from '../../services/api';

const Reviews = () => {
    const [reviews, setReviews] = useState<api.AdminReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setReviews(await api.adminGetReviews());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleApproval = async (id: string, isApproved: boolean) => {
    setBusyId(id);
    setError(null);
    try {
      const updated = await api.adminSetReviewApproval(id, isApproved);
      setReviews((prev) => prev.map((r) => (r.id === id ? updated : r)));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update review');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this review permanently? This cannot be undone.')) return;
    setBusyId(id);
    setError(null);
    try {
      await api.adminDeleteReview(id);
      setReviews((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to delete review');
    } finally {
      setBusyId(null);
    }
  };

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('en-PK', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });


  const pendingCount = reviews.filter((r) => !r.is_approved).length;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-semibold text-cream">Reviews</h1>
            <p className="mt-1 text-sm text-muted font-body">
              {pendingCount > 0
                ? `${pendingCount} review${pendingCount === 1 ? '' : 's'} awaiting your approval`
                : 'Nothing waiting for approval'}
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-sm border border-red-800 bg-red-900/20 p-4">
            <p className="text-sm text-red-400 font-body">{error}</p>
          </div>
        )}

        {loading ? (
          <LoadingSpinner />
        ) : reviews.length === 0 ? (
          <EmptyState
            title="No reviews yet"
            description="Customer reviews will appear here for approval before they show on the storefront."
          />
        ) : (
          <div className="space-y-3">
            {reviews.map((review) => (
              <div
                key={review.id}
                className={`rounded-sm border p-5 ${
                  review.is_approved
                    ? 'border-gold-soft/30 bg-ink-raised'
                    : 'border-gold/60 bg-gold-soft/5'
                }`}
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-cream font-body">
                      {review.customer_name}
                    </span>
                    <span className="text-sm text-gold" aria-label={`${review.rating} out of 5 stars`}>
                      {'★'.repeat(review.rating)}
                      <span className="text-gold-soft/30">{'★'.repeat(5 - review.rating)}</span>
                    </span>
                    <span
                      className={`rounded-sm px-2 py-0.5 text-[10px] font-body font-medium uppercase tracking-wider ${
                        review.is_approved
                          ? 'bg-green-900/30 text-green-400'
                          : 'bg-gold-soft/20 text-gold'
                      }`}
                    >
                      {review.is_approved ? 'Published' : 'Pending'}
                    </span>
                  </div>
                  <span className="text-xs text-muted font-body">{formatDate(review.created_at)}</span>
                </div>

                {review.title && (
                  <p className="mb-1 text-sm font-medium text-gold font-body">{review.title}</p>
                )}
                <p className="mb-4 text-sm leading-relaxed text-muted font-body">{review.content}</p>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleApproval(review.id, !review.is_approved)}
                    disabled={busyId === review.id}
                    className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-50"
                  >
                    {review.is_approved ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    onClick={() => handleDelete(review.id)}
                    disabled={busyId === review.id}
                    className="btn-danger py-1.5 px-3 text-xs disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default Reviews;
