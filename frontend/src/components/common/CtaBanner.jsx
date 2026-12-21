import { ArrowRight, Phone } from 'lucide-react';
import { COMPANY_INFO } from '../../data/companyInfo';
import Button from './Button';
import Container from './Container';

export function CtaBanner({
  eyebrow = 'Industrial Automation Partner',
  title = 'Need a Custom CNC, PLC, or Retrofitting Solution?',
  subtitle = 'Discuss your machine automation, reconditioning, or spares requirements with our engineering team.',
  primaryLabel = 'Submit an Enquiry',
  primaryTo = '/enquiry',
  variant = 'dark',
}) {
  const isLight = variant === 'light';
  const sectionClasses = isLight
    ? 'bg-[#fff4ed] py-14 text-charcoal-900 sm:py-16'
    : 'bg-charcoal-900 py-14 text-white sm:py-16';
  const panelClasses = isLight
    ? 'border-charcoal-200 bg-white'
    : 'border-charcoal-800 bg-charcoal-950/60';

  return (
    <section className={sectionClasses}>
      <Container>
        <div
          className={`flex flex-col items-start justify-between gap-8 rounded-xl border p-8 sm:p-10 lg:flex-row lg:items-center ${panelClasses}`}
        >
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-400">
              {eyebrow}
            </p>
            <h2
              className={`mt-2 text-2xl font-bold tracking-tight sm:text-3xl ${
                isLight ? 'text-charcoal-950' : 'text-white'
              }`}
            >
              {title}
            </h2>
            <p
              className={`mt-3 text-sm leading-relaxed sm:text-base ${
                isLight ? 'text-charcoal-600' : 'text-charcoal-300'
              }`}
            >
              {subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button to={primaryTo} variant="primary" size="lg">
              {primaryLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              href={`tel:${COMPANY_INFO.phones[0]}`}
              variant="outline"
              size="lg"
              className={
                isLight
                  ? ''
                  : 'border-charcoal-700 bg-charcoal-800 text-white hover:border-brand-500 hover:bg-charcoal-800 hover:text-brand-400'
              }
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {COMPANY_INFO.phones[0]}
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default CtaBanner;
