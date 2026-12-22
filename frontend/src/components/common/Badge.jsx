const VARIANT_CLASSES = {
  orange: 'bg-brand-50 text-brand-700 border-brand-200',
  charcoal: 'bg-charcoal-950 text-charcoal-100 border-charcoal-800',
  neutral: 'bg-charcoal-50 text-charcoal-600 border-charcoal-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  danger: 'bg-red-50 text-red-700 border-red-200',
  navy: 'bg-navy-50 text-navy-700 border-navy-200',
  purple: 'bg-purple-50 text-purple-700 border-purple-200',
};

export function Badge({
  children,
  variant = 'orange',
  className = '',
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.orange
      } ${className}`.trim()}
    >
      {children}
    </span>
  );
}

export default Badge;
