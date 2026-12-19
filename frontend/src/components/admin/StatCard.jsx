import { Card } from '../common/Card';

export function StatCard({
  title,
  value,
  note,
  icon: Icon,
  variant = 'default',
  trend,
}) {
  const VARIANT_CLASSES = {
    default: 'text-charcoal-950 border-charcoal-200',
    brand: 'text-brand-600 border-brand-200 bg-brand-50',
    success: 'text-emerald-700 border-emerald-200 bg-emerald-50',
    warning: 'text-amber-700 border-amber-200 bg-amber-50',
    danger: 'text-red-700 border-red-200 bg-red-50',
  };

  return (
    <Card
      className={`flex items-start justify-between gap-4 border-l-4 ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.default
      }`}
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
          {title}
        </p>
        <p className="mt-1.5 text-3xl font-bold">{value}</p>
        {note && <p className="mt-1 text-xs text-charcoal-500">{note}</p>}
        {trend && (
          <p className="mt-2 text-xs font-semibold">
            {trend.positive ? '+' : ''}{trend.value}% {trend.label}
          </p>
        )}
      </div>
      {Icon && (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-charcoal-100 text-charcoal-600">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      )}
    </Card>
  );
}

export default StatCard;
