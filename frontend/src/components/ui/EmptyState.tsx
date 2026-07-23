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
  icon = '◇',
  title,
  description,
  actionLabel,
  actionTo,
}) => {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
      <span className="mb-4 text-4xl text-gold-soft">{icon}</span>
      <h3 className="mb-2 text-display-3 font-display font-semibold text-cream">{title}</h3>
      {description && <p className="mb-6 max-w-md text-muted">{description}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn-primary py-3 px-6 text-sm">
          {actionLabel}
        </Link>
      )}
    </div>
  );
};

export default EmptyState;
