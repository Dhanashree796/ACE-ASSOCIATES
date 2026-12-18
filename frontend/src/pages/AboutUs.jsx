import { Building2, Compass, Target, UserCheck, Users } from 'lucide-react';
import {
  Badge,
  Card,
  Container,
  CtaBanner,
  IndustrialImage,
  PageHero,
  SectionHeading,
} from '../components/common';
import { COMPANY_INFO } from '../data/companyInfo';

export function AboutUs() {
  return (
    <>
      <PageHero
        eyebrow={`Established ${COMPANY_INFO.established}`}
        title="About ACE ASSOCIATES"
        subtitle="Delivering practical, reliable industrial automation, CNC machinery, and retrofitting solutions from Kolhapur since 2005–06."
        breadcrumbLabel="About Us"
      />

      {/* Company Background & Proprietor */}
      <section className="py-16 sm:py-20 bg-white">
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

              <div className="mt-6 rounded-lg border border-charcoal-200 bg-charcoal-50 p-5">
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

      {/* Vision, Mission, Business Goals */}
      <section className="py-16 sm:py-20 bg-charcoal-50 border-y border-charcoal-200">
        <Container>
          <SectionHeading
            eyebrow="Our Direction"
            title="Vision, Mission & Business Goals"
            align="center"
          />

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <Card hoverable>
              <Compass className="h-7 w-7 text-brand-600" aria-hidden="true" />
              <h3 className="mt-4 text-lg font-bold text-charcoal-950">
                Our Vision
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-600">
                To be a trusted industrial automation partner recognized for
                engineering reliability, precision CNC solutions, and responsive
                technical service.
              </p>
            </Card>

            <Card hoverable>
              <Target className="h-7 w-7 text-brand-600" aria-hidden="true" />
              <h3 className="mt-4 text-lg font-bold text-charcoal-950">
                Our Mission
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-600">
                To help manufacturing plants improve productivity and machine
                uptime through well-engineered special purpose machines, CNC
                retrofitting, PLC integration, and dependable spares support.
              </p>
            </Card>

            <Card hoverable>
              <Badge variant="orange">Business Goals</Badge>
              <h3 className="mt-3 text-lg font-bold text-charcoal-950">
                Customer-Focused Execution
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-600">
                Deliver cost-effective system upgradation, maintain transparent
                communication, and build long-term partnerships with industrial
                clients.
              </p>
            </Card>
          </div>
        </Container>
      </section>

      {/* Engineering Team & Infrastructure */}
      <section className="py-16 sm:py-20 bg-white">
        <Container>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Card padding="lg" className="bg-charcoal-50">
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

            <Card padding="lg" className="bg-charcoal-50">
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

      <CtaBanner />
    </>
  );
}

export default AboutUs;
