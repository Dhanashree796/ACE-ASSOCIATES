import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import Container from './Container';

export function PageHero({
  eyebrow,
  title,
  subtitle,
  breadcrumbLabel,
}) {
  return (
    <section className="relative overflow-hidden bg-charcoal-950 text-white border-b border-charcoal-800">
      <div
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-600 via-brand-500 to-brand-700"
        aria-hidden="true"
      />
      <Container className="py-12 sm:py-16 lg:py-20">
        {breadcrumbLabel && (
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs font-medium text-charcoal-300">
            <Link to="/" className="hover:text-brand-400 transition-colors">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-charcoal-500" aria-hidden="true" />
            <span className="text-brand-400" aria-current="page">
              {breadcrumbLabel}
            </span>
          </nav>
        )}

        {eyebrow && (
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-brand-400">
            {eyebrow}
          </p>
        )}
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-charcoal-300 sm:text-lg">
            {subtitle}
          </p>
        )}
      </Container>
    </section>
  );
}

export default PageHero;
