export function PublicSectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  tone = 'light',
  titleColor,
  className = '',
}) {
  const centered = align === 'center';
  const dark = tone === 'dark';

  return (
    <div
      className={`${centered ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'} ${className}`.trim()}
    >
      {eyebrow && (
        <p
          className={`ace-pub-eyebrow ${
            centered ? 'justify-center' : ''
          } ${dark ? 'text-[#ff792d]' : 'text-[#fd5f04]'}`}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={`ace-pub-title ${dark ? 'text-white' : 'text-[#1e2023]'}`}
        style={titleColor ? { color: titleColor } : undefined}
      >
        {title}
      </h2>
      {subtitle && (
        <p className={`ace-pub-lead ${dark ? 'text-white/70' : ''}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

export default PublicSectionHeading;
