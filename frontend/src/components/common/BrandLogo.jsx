import logoDark from '../../assets/logo.png';
import logoLight from '../../assets/logo-light.png';

/**
 * BrandLogo
 * variant:
 *   "dark"  -> logo.png (dark text, for light/white backgrounds, e.g. navbar)
 *   "light" -> logo-light.png (white text, for dark backgrounds, e.g. footer/sidebar)
 *   "auto"  -> uses the `dark` boolean prop (true = dark background => light logo)
 */
export function BrandLogo({ variant = 'auto', dark = false, className = '', ...rest }) {
  const useLight = variant === 'light' || (variant === 'auto' && dark === true);
  const src = useLight ? logoLight : logoDark;

  return (
    <img
      src={src}
      alt="ACE ASSOCIATES"
      className={`h-9 w-auto object-contain sm:h-11 ${className}`.trim()}
      {...rest}
    />
  );
}

export default BrandLogo;
