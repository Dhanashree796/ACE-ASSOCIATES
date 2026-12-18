import { COMPANY_INFO } from '../../data/companyInfo';

/**
 * Automatically resolves the original logo placed in src/assets/.
 * To target a specific file when multiple assets exist, replace this with:
 *   import logoImg from '../../assets/your-logo-file.png';
 */
const assetModules = import.meta.glob('../../assets/*.{png,jpg,jpeg,svg,webp}', {
  eager: true,
  import: 'default',
});

const resolvedLogoSrc = Object.values(assetModules)[0] || null;

export function BrandLogo({ className = '', variant = 'light' }) {
  const isDarkSurface = variant === 'dark';

  if (resolvedLogoSrc) {
    return (
      <img
        src={resolvedLogoSrc}
        alt={`${COMPANY_INFO.name} — ${COMPANY_INFO.tagline}`}
        className={`h-10 w-auto object-contain ${className}`}
      />
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-2.5 select-none ${className}`}
      aria-label={COMPANY_INFO.name}
    >
      <span
        className={`inline-flex items-center justify-center rounded-md border px-2.5 py-1.5 text-xs font-bold tracking-wider uppercase ${
          isDarkSurface
            ? 'border-charcoal-700 bg-charcoal-800 text-brand-400'
            : 'border-brand-200 bg-brand-50 text-brand-700'
        }`}
      >
        LOGO
      </span>
      <span className="flex flex-col leading-tight">
        <span
          className={`text-base font-bold tracking-tight ${
            isDarkSurface ? 'text-white' : 'text-charcoal-950'
          }`}
        >
          {COMPANY_INFO.name}
        </span>
        <span
          className={`text-[11px] font-medium ${
            isDarkSurface ? 'text-charcoal-300' : 'text-charcoal-600'
          }`}
        >
          {COMPANY_INFO.tagline}
        </span>
      </span>
    </div>
  );
}

export default BrandLogo;
