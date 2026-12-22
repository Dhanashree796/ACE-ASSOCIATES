import { ArrowRight, Phone } from 'lucide-react';
import Container from '../common/Container';
import { COMPANY_INFO } from '../../data/companyInfo';
import PublicButton from './PublicButton';
import Reveal from './Reveal';

export function PublicCta({
  eyebrow = 'Industrial Automation Partner',
  title = 'Need a Custom CNC, PLC, or Retrofitting Solution?',
  subtitle = 'Discuss your machine automation, reconditioning, or spares requirements with our engineering team.',
}) {
  return (
    <section className="ace-pub-cta">
      <div className="ace-pub-cta__glow" aria-hidden="true" />
      <Container className="relative z-10">
        <Reveal variant="up">
          <div className="ace-pub-cta__panel">
            <div className="max-w-2xl">
              <p className="ace-pub-eyebrow text-[#ff792d]">{eyebrow}</p>
              <h2 className="mt-4 text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl">
                {title}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-white/65 sm:text-base">
                {subtitle}
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
              <PublicButton to="/enquiry" variant="primary" icon={ArrowRight}>
                Submit an Enquiry
              </PublicButton>
              <PublicButton
                href={`tel:${COMPANY_INFO.phones[0]}`}
                variant="ghost"
                icon={Phone}
                iconPosition="left"
              >
                {COMPANY_INFO.phones[0]}
              </PublicButton>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

export default PublicCta;
