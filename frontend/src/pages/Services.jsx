import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Factory,
  Package,
  RefreshCw,
  Settings,
  Wrench,
} from 'lucide-react';
import { Container, CtaBanner, IndustrialImage } from '../components/common';
import {
  PublicButton,
  PublicPageHero,
  PublicSectionHeading,
  Reveal,
} from '../components/public';
import usePublicResource from '../hooks/usePublicResource';
import { fetchPublicServices } from '../services/publicApi';

const getServiceIcon = (title = '') => {
  const value = String(title).toLowerCase();
  if (value.includes('retrofit')) return Wrench;
  if (value.includes('recondition') || value.includes('upgrad')) return RefreshCw;
  if (
    value.includes('plc') ||
    value.includes('software') ||
    value.includes('control') ||
    value.includes('automation')
  ) {
    return Cpu;
  }
  if (value.includes('spare')) return Package;
  if (
    value.includes('special') ||
    value.includes('cnc') ||
    value.includes('machine')
  ) {
    return Factory;
  }
  return Settings;
};

const getImageUrl = (service) => {
  if (!service?.image) return '';
  if (typeof service.image === 'string') return service.image;
  return service.image.url || '';
};

function ServicesSkeleton() {
  return (
    <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="border border-[#1e2023]/10 bg-white">
          <div className="ace-pub-skeleton aspect-[16/10] w-full" />
          <div className="space-y-4 p-7">
            <div className="ace-pub-skeleton h-6 w-3/4" />
            <div className="ace-pub-skeleton h-4 w-full" />
            <div className="ace-pub-skeleton h-4 w-5/6" />
            <div className="ace-pub-skeleton h-4 w-2/3" />
            <div className="ace-pub-skeleton mt-6 h-[52px] w-44" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ServicesStateCard({ icon: Icon, title, message, onRetry }) {
  return (
    <div className="mt-12 border border-[#1e2023]/10 bg-white p-8 text-center sm:p-14">
      <div className="mx-auto flex h-14 w-14 items-center justify-center border border-[#fd5f04]/25 bg-[#fff3ed] text-[#fd5f04]">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="mt-6 text-xl font-bold text-[#1e2023] sm:text-2xl">{title}</h2>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#555555]">
        {message}
      </p>
      <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
        {onRetry && (
          <PublicButton
            variant="primary"
            icon={RefreshCw}
            iconPosition="left"
            onClick={onRetry}
          >
            Try Again
          </PublicButton>
        )}
        <PublicButton to="/contact" variant="outline" icon={ArrowRight}>
          Contact Us
        </PublicButton>
      </div>
    </div>
  );
}

export function Services() {
  const { data, loading, error, reload } = usePublicResource(fetchPublicServices);
  const services = Array.isArray(data) ? data : [];
  const serviceCount = services.length;

  return (
    <div className="ace-pub">
      <PublicPageHero
        eyebrow="What We Do"
        title="Industrial Automation Services"
        subtitle="End-to-end engineering services spanning Special Purpose CNC Machines, Retrofitting, Reconditioning, PLC Installations, Software Development, and Automation Spares."
        breadcrumbLabel="Services"
      />

      <section className="relative overflow-hidden bg-[#fffaf5] py-20 sm:py-24">
        <div
          className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#fd5f04]/5 blur-3xl"
          aria-hidden="true"
        />
        <Container className="relative">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <PublicSectionHeading
              eyebrow="Service Divisions"
              title={
                serviceCount > 0
                  ? `${serviceCount} Core Engineering ${
                      serviceCount === 1 ? 'Capability' : 'Capabilities'
                    }`
                  : 'Core Engineering Capabilities'
              }
              subtitle="Select any service below to submit a technical or commercial enquiry."
            />
            <div className="flex shrink-0 flex-col gap-2 border-l-4 border-[#fd5f04] pl-5">
              <span className="ace-pub-display text-3xl font-bold leading-none text-[#1e2023]">
                {loading ? '—' : String(serviceCount).padStart(2, '0')}
              </span>
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#555555]">
                Active Services
              </span>
            </div>
          </div>

          {loading ? (
            <ServicesSkeleton />
          ) : error ? (
            <ServicesStateCard
              icon={Settings}
              title="Unable to load services"
              message={
                error ||
                'Our services could not be loaded right now. Please try again in a moment.'
              }
              onRetry={reload}
            />
          ) : services.length === 0 ? (
            <ServicesStateCard
              icon={CheckCircle2}
              title="No services available yet"
              message="Please contact us directly for service inquiries."
              onRetry={reload}
            />
          ) : (
            <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {services.map((service, index) => {
                const Icon = getServiceIcon(service.title);
                const imageUrl = getImageUrl(service);
                const title = service.title || 'Untitled Service';
                const benefits = Array.isArray(service.benefits)
                  ? service.benefits.filter(Boolean)
                  : [];
                const detailSlug = service.slug || service._id;

                return (
                  <Reveal key={service._id || `${title}-${index}`} delay={(index % 3) * 100}>
                    <article className="ace-pub-card group h-full overflow-hidden">
                      <div className="ace-pub-card__media aspect-[16/10] w-full">
                        <IndustrialImage
                          src={imageUrl || null}
                          alt={title}
                          loading={index < 3 ? 'eager' : 'lazy'}
                          className="h-full w-full object-cover"
                        />
                        <div className="ace-pub-card__shine" aria-hidden="true" />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a1119]/55 via-transparent to-transparent" />
                        <span className="absolute left-4 top-4 z-10 bg-[#fd5f04] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white">
                          Service {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center border border-white/20 bg-[#0a1119]/75 text-[#ff792d] backdrop-blur-sm">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col p-6 sm:p-7">
                        <h2 className="text-xl font-bold leading-snug text-[#1e2023]">
                          {title}
                        </h2>
                        <p className="mt-3 text-[15px] leading-relaxed text-[#555555]">
                          {service.shortDescription || 'No description available.'}
                        </p>

                        {benefits.length > 0 && (
                          <ul className="mt-5 flex-1 space-y-2.5 border-t border-[#1e2023]/10 pt-5">
                            {benefits.map((point, benefitIndex) => (
                              <li
                                key={`${point}-${benefitIndex}`}
                                className="flex items-start gap-2.5 text-sm leading-relaxed text-[#3f454c]"
                              >
                                <CheckCircle2
                                  className="mt-0.5 h-4 w-4 shrink-0 text-[#fd5f04]"
                                  aria-hidden="true"
                                />
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        )}

                        <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[#1e2023]/10 pt-5">
                          <PublicButton
                            to={`/enquiry?item=${encodeURIComponent(title)}`}
                            variant="primary"
                            icon={ArrowRight}
                          >
                            Enquire Now
                          </PublicButton>
                          {detailSlug && (
                            <Link
                              to={`/services/${detailSlug}`}
                              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#1e2023] transition-colors hover:text-[#fd5f04]"
                            >
                              View Details
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                          )}
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          )}
        </Container>
      </section>

      <CtaBanner variant="light" headingColor="#FFFFFF" />
    </div>
  );
}

export default Services;
