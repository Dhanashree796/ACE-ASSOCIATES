import { useState } from 'react';

export function ErrorBoundary({ children }) {
  const [hasError, setHasError] = useState(null);

  if (hasError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-charcoal-50">
        <div className="max-w-md bg-white rounded-xl border border-charcoal-200 shadow-2xl p-8">
          <h2 className="text-lg font-bold text-charcoal-950 mb-2">
            Something went wrong
          </h2>
          <p className="text-sm text-charcoal-600 mb-6">
            An unexpected error occurred in the admin panel. You can refresh the page to continue.
          </p>
          <button
            onClick={() => {
              setHasError(null);
              window.location.reload();
            }}
            className="inline-flex items-center justify-center rounded-md border border-brand-600 bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 transition-colors"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  return children;
}

export default ErrorBoundary;
