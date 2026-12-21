
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import Container from './Container';

export function PageHero({
  eyebrow,
  title,
  subtitle,
  breadcrumbLabel,
  backgroundImage,
  align = 'left',
}) {
  const hasBg = Boolean(backgroundImage);
  const centered = align === 'center';

  return (
    <section
      className={`relative overflow-hidden border-b ${
        hasBg
          ? 'border-charcoal-900 bg-charcoal-950 text-white'
          : 'border-charcoal-200 bg-brand-25'
      }`}
    >
      {hasBg ? (
        <div className="absolute inset-0 -z-0" aria-hidden="true">
          <div
            className="hero-bg-zoom absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${backgroundImage})` }}
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,10,10,0.82)_0%,rgba(10,10,10,0.68)_35%,rgba(10,10,10,0.45)_100%)]" />
          <div className="absolute inset-0 bg-black/20" />
        </div>
      ) : (
        <div
          className="absolute inset-x-0 top-0 h-1 bg-brand-600"
          aria-hidden="true"
        />
      )}

      <Container
        className={`relative z-10 ${
          hasBg
            ? 'py-16 sm:py-20 lg:py-28'
            : 'py-10 sm:py-14 lg:py-16'
        } ${centered ? 'text-center' : ''}`}
      >
        {breadcrumbLabel && (
          <nav
            aria-label="Breadcrumb"
            className={`mb-5 flex items-center gap-2 text-sm font-medium ${
              centered ? 'justify-center' : ''
            } ${hasBg ? 'text-white/75' : 'text-charcoal-500'}`}
          >
            <Link
              to="/"
              className={`transition-colors ${
                hasBg ? 'hover:text-brand-400' : 'hover:text-brand-600'
              }`}
            >
              Home
            </Link>

            {centered ? (
              <span
                className="h-1.5 w-1.5 rounded-full bg-brand-500"
                aria-hidden="true"
              />
            ) : (
              <ChevronRight
                className={`h-4 w-4 ${
                  hasBg ? 'text-brand-500' : 'text-charcoal-300'
                }`}
                aria-hidden="true"
              />
            )}

            <span
              className={
                hasBg ? 'text-white' : 'text-charcoal-900'
              }
              aria-current="page"
            >
              {breadcrumbLabel}
            </span>
          </nav>
        )}

        {eyebrow && (
          <p
            className={`mb-3 text-xs font-bold uppercase tracking-[0.24em] ${
              hasBg ? 'text-brand-400' : 'text-brand-600'
            }`}
          >
            {eyebrow}
          </p>
        )}

        <h1
          className={`font-extrabold tracking-tight ${
            hasBg
              ? 'text-4xl leading-[1.08] text-white sm:text-5xl lg:text-6xl'
              : 'text-3xl text-charcoal-950 sm:text-4xl lg:text-5xl'
          }`}
        >
          {title}
        </h1>

        {subtitle && (
          <p
            className={`mt-5 max-w-2xl text-base leading-relaxed sm:text-lg ${
              centered ? 'mx-auto' : ''
            } ${hasBg ? 'text-white/80' : 'text-charcoal-600'}`}
          >
            {subtitle}
          </p>
        )}
      </Container>
    </section>
  );
}

export default PageHero;
