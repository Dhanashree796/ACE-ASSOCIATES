const SIZE_CLASSES = {
  narrow: 'max-w-[var(--container-narrow)]',
  default: 'max-w-[var(--container-site)]',
  full: 'max-w-full',
};

export function Container({
  children,
  size = 'default',
  as: Component = 'div',
  className = '',
  ...props
}) {
  return (
    <Component
      className={`mx-auto w-full px-4 sm:px-6 lg:px-8 ${SIZE_CLASSES[size] || SIZE_CLASSES.default} ${className}`.trim()}
      {...props}
    >
      {children}
    </Component>
  );
}

export default Container;
