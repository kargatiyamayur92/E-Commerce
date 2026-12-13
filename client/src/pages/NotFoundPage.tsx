import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="liquid-glass max-w-lg rounded-3xl p-8 text-center sm:p-12">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-cyan-300">
          Error 404
        </p>
        <h1 className="mt-3 font-display text-6xl font-bold text-white sm:text-7xl">
          404
        </h1>
        <h2 className="mt-3 font-display text-xl font-semibold text-slate-100">
          Page Not Found
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          The page you are looking for does not exist, has been moved, or
          requires a valid encrypted route.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="glass-btn-secondary p-4">
            <Home className="h-4 w-4" />
            Back to Home
          </Link>
          <button
            type="button"
            onClick={() => window.history.back()}
            className="glass-btn-secondary"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
}
