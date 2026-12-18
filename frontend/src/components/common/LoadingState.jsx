import { Loader2 } from 'lucide-react';

export function LoadingState({
  label = 'Loading...',
  size = 'md',
  className = '',
}) {
  const iconSize = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-8 w-8' : 'h-6 w-6';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 py-10 text-charcoal-600 ${className}`.trim()}
    >
      <Loader2
        className={`${iconSize} animate-spin text-brand-600`}
        aria-hidden="true"
      />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

export default LoadingState;
