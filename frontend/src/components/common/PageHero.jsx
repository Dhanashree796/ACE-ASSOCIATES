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
    <section className="relative overflow-hidden border-b border-charcoal-200 bg-white">
      <div
        className="absolute inset-x-0 top-0 h-1 bg-brand-600"
        aria-hidden="true"
      />
      <Container className="py-10 sm:py-14 lg:py-16">
        {breadcrumbLabel && (
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs font-medium text-charcoal-500">
            <Link to="/" className="hover:text-brand-600 transition-colors">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-charcoal-300" aria-hidden="true" />
            <span className="text-charcoal-900" aria-current="page">
              {breadcrumbLabel}
            </span>
          </nav>
        )}

        {eyebrow && (
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-brand-600">
            {eyebrow}
          </p>
        )}
        <h1 className="text-3xl font-bold tracking-tight text-charcoal-950 sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-charcoal-600 sm:text-lg">
            {subtitle}
          </p>
        )}
      </Container>
    </section>
  );
}

export default PageHero;
