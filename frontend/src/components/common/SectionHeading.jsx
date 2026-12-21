export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  as: Heading = 'h2',
  className = '',
}) {
  const isCentered = align === 'center';

  return (
    <div
      className={`${isCentered ? 'mx-auto max-w-2xl text-center' : 'max-w-3xl text-left'} ${className}`.trim()}
    >
      {eyebrow && (
        <p className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-600">
          <span
            className="inline-block h-1.5 w-4 rounded-full bg-brand-600"
            aria-hidden="true"
          />
          {eyebrow}
        </p>
      )}
      <Heading className="text-2xl font-bold tracking-tight text-charcoal-950 sm:text-3xl border-l-4 border-brand-600 pl-3">
        {title}
      </Heading>
      {subtitle && (
        <p className="mt-3 text-base leading-relaxed text-charcoal-600">
          {subtitle}
        </p>
      )}
    </div>
  );
}

export default SectionHeading;
