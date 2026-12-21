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
    default: {
      border: 'border-charcoal-200',
      accent: 'border-l-4 border-charcoal-600',
      iconBg: 'bg-charcoal-50',
      iconText: 'text-charcoal-600',
    },
    brand: {
      border: 'border-brand-200',
      accent: 'border-l-4 border-brand-600',
      iconBg: 'bg-brand-50',
      iconText: 'text-brand-600',
    },
    success: {
      border: 'border-emerald-200',
      accent: 'border-l-4 border-emerald-600',
      iconBg: 'bg-emerald-50',
      iconText: 'text-emerald-600',
    },
    warning: {
      border: 'border-amber-200',
      accent: 'border-l-4 border-amber-600',
      iconBg: 'bg-amber-50',
      iconText: 'text-amber-600',
    },
    danger: {
      border: 'border-red-200',
      accent: 'border-l-4 border-red-600',
      iconBg: 'bg-red-50',
      iconText: 'text-red-600',
    },
  };

  const cls = VARIANT_CLASSES[variant] || VARIANT_CLASSES.default;

  return (
    <Card
      className={`flex items-start justify-between gap-4 ${cls.border} ${cls.accent} shadow-sm transition-all duration-200 hover:shadow-md hover:border-brand-300/50`}
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
          {title}
        </p>
        <p className="mt-1.5 text-3xl font-bold tracking-tight text-charcoal-900">
          {value}
        </p>
        {note && <p className="mt-1 text-xs text-charcoal-500">{note}</p>}
        {trend && (
          <p className={`mt-2 text-xs font-semibold ${trend.positive ? 'text-emerald-600' : 'text-red-600'}`}>
            {trend.positive ? '+' : ''}{trend.value}% {trend.label}
          </p>
        )}
      </div>
      {Icon && (
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${cls.iconBg} ${cls.iconText}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      )}
    </Card>
  );
}

export default StatCard;
