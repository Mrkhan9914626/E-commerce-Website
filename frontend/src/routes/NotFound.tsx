import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-24 text-center">
      <div className="mb-6 text-8xl">🪔</div>
      <h1 className="mb-4 font-display text-6xl font-bold text-gold-600">404</h1>
      <p className="mb-2 text-xl font-semibold text-charcoal-700">Page Not Found</p>
      <p className="mb-8 text-charcoal-500">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/" className="btn-primary">
        Back to Home
      </Link>
    </div>
  );
};

export default NotFound;
