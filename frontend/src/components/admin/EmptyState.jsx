import { Archive, AlertTriangle } from 'lucide-react';

export function EmptyState({
  icon: Icon = Archive,
  title = 'No data available',
  subtitle = '',
  actionLabel,
  onAction,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center py-16 text-center ${className}`.trim()}
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-charcoal-100 text-charcoal-400 mb-4 shrink-0">
        <Icon className="h-8 w-8" aria-hidden="true" />
      </div>
      <h2 className="text-lg font-bold text-charcoal-950">{title}</h2>
      {subtitle && (
        <p className="mt-2 text-sm text-charcoal-500 max-w-xs">{subtitle}</p>
      )}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 inline-flex items-center gap-2 rounded-md border border-brand-600 bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700 transition-colors cursor-pointer"
        >
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export default EmptyState;
