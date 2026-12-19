import aceLogo from '../../assets/logo.png';

export function BrandLogo({ className = '', variant = 'light' }) {
  const isDarkSurface = variant === 'dark';

  const image = (
    <img
      src={aceLogo}
      alt="ACE ASSOCIATES – Industrial Automation Solution"
      className={`h-9 w-auto object-contain sm:h-11 ${className}`.trim()}
    />
  );

  if (isDarkSurface) {
    return (
      <span className="inline-flex items-center rounded-md bg-white px-2.5 py-1.5 shadow-xs">
        {image}
      </span>
    );
  }

  return image;
}

export default BrandLogo;
