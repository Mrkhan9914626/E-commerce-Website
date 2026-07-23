import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-24 text-center">
      <div className="mb-6 inline-flex items-center justify-center w-20 h-20 border border-gold-soft/30" style={{ borderRadius: '2px' }}>
        <span className="text-gold text-3xl">◆</span>
      </div>
      <h1 className="mb-4 font-display text-7xl font-semibold text-gold tracking-display">404</h1>
      <p className="mb-2 text-xl font-body font-light text-cream">Page Not Found</p>
      <p className="mb-8 text-muted font-body max-w-md">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/" className="btn-primary py-3 px-8 text-sm">
        Back to Home
      </Link>
    </div>
  );
};

export default NotFound;
