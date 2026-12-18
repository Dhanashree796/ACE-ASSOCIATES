const VARIANT_CLASSES = {
  orange: 'bg-brand-50 text-brand-700 border-brand-200',
  charcoal: 'bg-charcoal-900 text-white border-charcoal-900',
  neutral: 'bg-charcoal-100 text-charcoal-700 border-charcoal-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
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
