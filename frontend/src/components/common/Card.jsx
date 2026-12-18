const PADDING_CLASSES = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export function Card({
  children,
  padding = 'md',
  hoverable = false,
  as: Component = 'div',
  className = '',
  ...props
}) {
  return (
    <Component
      className={`rounded-lg border border-charcoal-200 bg-white shadow-[var(--shadow-card)] ${
        hoverable
          ? 'transition-shadow duration-200 hover:shadow-[var(--shadow-elevated)] hover:border-charcoal-300'
          : ''
      } ${PADDING_CLASSES[padding] ?? PADDING_CLASSES.md} ${className}`.trim()}
      {...props}
    >
      {children}
    </Component>
  );
}

export default Card;
