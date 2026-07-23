import { type FC } from 'react';
import { Link } from 'react-router-dom';

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  actionTo?: string;
}

const EmptyState: FC<EmptyStateProps> = ({
  icon = '📭',
  title,
  description,
  actionLabel,
  actionTo,
}) => {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
      <span className="mb-4 text-5xl">{icon}</span>
      <h3 className="mb-2 text-xl font-semibold text-charcoal-700">{title}</h3>
      {description && <p className="mb-6 max-w-md text-charcoal-500">{description}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn-primary">
          {actionLabel}
        </Link>
      )}
    </div>
  );
};

export default EmptyState;
