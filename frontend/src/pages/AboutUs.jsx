import { useEffect } from 'react';
import { Award, Building2, Compass, Target, UserCheck, Users } from 'lucide-react';
import {
  Card,
  Container,
  CtaBanner,
  IndustrialImage,
  PageHero,
  SectionHeading,
} from '../components/common';
import { COMPANY_INFO } from '../data/companyInfo';
import heroBg from '../assets/hero/hero-bg.png';

export function AboutUs() {
  useEffect(() => {
    const cards = Array.from(
      document.querySelectorAll('.ace-about-highlight.reveal-up'),
    );
    if (cards.length === 0) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cards.forEach((card) => card.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.65 },
    );

    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <PageHero
        title="About Us"
        breadcrumbLabel="About Us"
        backgroundImage={heroBg}
        align="center"
      />

      {/* Vision, Mission, Business Goals (ThermaField icon-box style) */}
      <section
        aria-label="Vision, mission, and business goals"
        className="ace-about-cards-section"
      >
        <Container>
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-[18px] md:grid-cols-3">
            <article
              className="ace-about-highlight reveal-up"
              style={{ '--reveal-delay': '250ms' }}
            >
              <div className="ace-ib7 h-full">
                <div className="ace-ib7__inner">
                  <div className="ace-ib7__icon" aria-hidden="true">
                    <Compass />
                  </div>
                  <h3 className="ace-ib7__title">Our Vision</h3>
                  <p className="ace-ib7__desc">
                    To be a trusted industrial automation partner recognized for
                    engineering reliability, precision CNC solutions, and
                    responsive technical service.
                  </p>
                </div>
              </div>
            </article>

            <article
              className="ace-about-highlight reveal-up"
              style={{ '--reveal-delay': '350ms' }}
            >
              <div className="ace-ib7 h-full">
                <div className="ace-ib7__inner">
                  <div className="ace-ib7__icon" aria-hidden="true">
                    <Target />
                  </div>
                  <h3 className="ace-ib7__title">Our Mission</h3>
                  <p className="ace-ib7__desc">
                    To help manufacturing plants improve productivity and machine
                    uptime through well-engineered special purpose machines, CNC
                    retrofitting, PLC integration, and dependable spares support.
                  </p>
                </div>
              </div>
            </article>

            <article
              className="ace-about-highlight reveal-up"
              style={{ '--reveal-delay': '450ms' }}
            >
              <div className="ace-ib7 h-full">
                <div className="ace-ib7__inner">
                  <div className="ace-ib7__icon" aria-hidden="true">
                    <Award />
                  </div>
                  <h3 className="ace-ib7__title">Customer-Focused Execution</h3>
                  <p className="ace-ib7__desc">
                    Deliver cost-effective system upgradation, maintain
                    transparent communication, and build long-term partnerships
                    with industrial clients.
                  </p>
                </div>
              </div>
            </article>
          </div>
        </Container>
      </section>

      {/* Company Background & Proprietor */}
      <section className="py-16 sm:py-20 bg-[#fff4ed]">
        <Container>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <SectionHeading
                eyebrow="Company Background"
                title="Two Decades of Industrial Automation Expertise"
                subtitle={`${COMPANY_INFO.name} was established in ${COMPANY_INFO.established} with a focused commitment to supporting manufacturing industries with dependable ${COMPANY_INFO.tagline.toLowerCase()}s.`}
              />
              <p className="mt-4 text-sm leading-relaxed text-charcoal-600 sm:text-base">
                Operating from {COMPANY_INFO.address}, we work closely with
                foundries, automotive component manufacturers, and engineering
                units to design special purpose CNC machines, retrofit legacy
                equipment, install PLC control systems, and supply critical
                automation spares.
              </p>

              <div className="mt-6 rounded-lg border border-charcoal-200 bg-white p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                    <UserCheck className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                      Proprietor
                    </p>
                    <p className="text-base font-bold text-charcoal-950">
                      {COMPANY_INFO.proprietor}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-xl border border-charcoal-200 shadow-[var(--shadow-card)]">
                <IndustrialImage
                  src="https://images.unsplash.com/photo-1537462715879-360eeb61a0ad?auto=format&fit=crop&w=1000&q=80"
                  alt="Industrial CNC machining and automation engineering"
                  className="h-80 w-full object-cover"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Engineering Team & Infrastructure */}
      <section className="py-16 sm:py-20 bg-[#fff4ed]">
        <Container>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Card padding="lg" className="bg-white">
              <Users className="h-7 w-7 text-brand-600" aria-hidden="true" />
              <h3 className="mt-4 text-xl font-bold text-charcoal-950">
                Engineering Team
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-600">
                Our multidisciplinary engineering capability spans mechanical
                reconditioning, electrical control panel assembly, CNC
                retrofitting, and PLC/HMI software development—supporting clients
                from requirement analysis to shop-floor commissioning.
              </p>
            </Card>

            <Card padding="lg" className="bg-white">
              <Building2 className="h-7 w-7 text-brand-600" aria-hidden="true" />
              <h3 className="mt-4 text-xl font-bold text-charcoal-950">
                Infrastructure
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-600">
                Located at {COMPANY_INFO.address}, our workshop and engineering
                setup supports machine assembly, electrical panel fabrication,
                testing, and spares stocking for industrial automation projects.
              </p>
            </Card>
          </div>
        </Container>
      </section>

      <CtaBanner variant="light" />
    </>
  );
}

export default AboutUs;
