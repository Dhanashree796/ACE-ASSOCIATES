import { CheckCircle2, FileText, Info } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Container,
  CtaBanner,
  PageHero,
  SectionHeading,
} from '../components/common';
import { COMPANY_INFO } from '../data/companyInfo';
import { SERVICES_DATA } from '../data/siteData';

export function CompanyProfile() {
  return (
    <>
      <PageHero
        eyebrow="Corporate Overview"
        title="Company Profile"
        subtitle={`Comprehensive profile of ${COMPANY_INFO.name} — ${COMPANY_INFO.tagline}, established ${COMPANY_INFO.established}.`}
        breadcrumbLabel="Company Profile"
      />

      {/* Detailed Introduction & Company Information */}
      <section className="py-16 sm:py-20 bg-white">
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionHeading
                eyebrow="Introduction"
                title={COMPANY_INFO.name}
                subtitle={`Established in ${COMPANY_INFO.established}, ${COMPANY_INFO.name} is an industrial automation enterprise based in Gokulshirgaon M.I.D.C., Kolhapur, Maharashtra.`}
              />
              <p className="mt-4 text-sm leading-relaxed text-charcoal-600 sm:text-base">
                Under the proprietorship of {COMPANY_INFO.proprietor}, the
                organization focuses on providing end-to-end engineering
                solutions for CNC machinery, PLC-based industrial automation,
                machine reconditioning, and automation spares.
              </p>

              <h3 className="mt-8 text-lg font-bold text-charcoal-950">
                Core Business Activities
              </h3>
              <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {SERVICES_DATA.map((service) => (
                  <li
                    key={service.id}
                    className="flex items-start gap-2.5 rounded-md border border-charcoal-200 bg-charcoal-50 p-3 text-sm font-medium text-charcoal-800"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
                      aria-hidden="true"
                    />
                    <span>{service.title}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <Card padding="lg" className="bg-charcoal-50">
                <h3 className="text-lg font-bold text-charcoal-950">
                  Company Information
                </h3>
                <dl className="mt-4 divide-y divide-charcoal-200 text-sm">
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="font-medium text-charcoal-500">Company Name</dt>
                    <dd className="font-semibold text-charcoal-900 text-right">
                      {COMPANY_INFO.name}
                    </dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="font-medium text-charcoal-500">Tagline</dt>
                    <dd className="font-semibold text-charcoal-900 text-right">
                      {COMPANY_INFO.tagline}
                    </dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="font-medium text-charcoal-500">Established</dt>
                    <dd className="font-semibold text-charcoal-900 text-right">
                      {COMPANY_INFO.established}
                    </dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="font-medium text-charcoal-500">Proprietor</dt>
                    <dd className="font-semibold text-charcoal-900 text-right">
                      {COMPANY_INFO.proprietor}
                    </dd>
                  </div>
                  <div className="py-3">
                    <dt className="font-medium text-charcoal-500">Address</dt>
                    <dd className="mt-1 font-medium text-charcoal-900">
                      {COMPANY_INFO.address}
                    </dd>
                  </div>
                  <div className="py-3">
                    <dt className="font-medium text-charcoal-500">Phone</dt>
                    <dd className="mt-1 font-medium text-charcoal-900">
                      {COMPANY_INFO.phones.join(' / ')}
                    </dd>
                  </div>
                  <div className="py-3">
                    <dt className="font-medium text-charcoal-500">Email</dt>
                    <dd className="mt-1 font-medium text-charcoal-900 break-all">
                      {COMPANY_INFO.email}
                    </dd>
                  </div>
                </dl>
              </Card>

              {/* Company Profile PDF Download Area (Placeholder) */}
              <Card padding="lg" className="border-brand-200 bg-brand-50/40">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                    <FileText className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <Badge variant="orange">Document Placeholder</Badge>
                    <h3 className="mt-2 text-base font-bold text-charcoal-950">
                      Company Profile PDF
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-charcoal-600">
                      The downloadable Company Profile PDF will be linked here
                      once the official document is supplied.
                    </p>
                    <div className="mt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled
                        aria-describedby="pdf-placeholder-note"
                      >
                        <Info className="h-4 w-4" aria-hidden="true" />
                        PDF Coming Soon
                      </Button>
                      <p
                        id="pdf-placeholder-note"
                        className="mt-1.5 text-[11px] text-charcoal-500"
                      >
                        Pending official company profile PDF upload.
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </Container>
      </section>

      {/* Technical Capabilities & Infrastructure */}
      <section className="py-16 sm:py-20 bg-charcoal-50 border-t border-charcoal-200">
        <Container>
          <SectionHeading
            eyebrow="Capabilities"
            title="Technical Capabilities & Infrastructure"
            subtitle="Structured engineering workflows supporting machine building, retrofitting, and industrial control integration."
          />

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <Card>
              <h3 className="text-base font-bold text-charcoal-950">
                CNC &amp; Special Purpose Engineering
              </h3>
              <p className="mt-2 text-sm text-charcoal-600">
                Design, assembly, and commissioning of special purpose CNC
                machines and retrofitting of existing machine tools.
              </p>
            </Card>
            <Card>
              <h3 className="text-base font-bold text-charcoal-950">
                PLC, Controls &amp; Software
              </h3>
              <p className="mt-2 text-sm text-charcoal-600">
                Control cabinet wiring, PLC installations, and custom automation
                software development for reliable shop-floor operation.
              </p>
            </Card>
            <Card>
              <h3 className="text-base font-bold text-charcoal-950">
                Workshop &amp; Spares Support
              </h3>
              <p className="mt-2 text-sm text-charcoal-600">
                M.I.D.C. Gokulshirgaon infrastructure for machine reconditioning
                and mechanical &amp; electrical automation spares supply.
              </p>
            </Card>
          </div>
        </Container>
      </section>

      <CtaBanner />
    </>
  );
}

export default CompanyProfile;
