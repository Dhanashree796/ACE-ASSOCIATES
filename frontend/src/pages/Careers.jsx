import { Briefcase, CheckCircle2, MapPin } from 'lucide-react';
import {
  Badge,
  Card,
  Container,
  PageHero,
  SectionHeading,
} from '../components/common';
import { CareerApplicationForm } from '../components/forms';
import { COMPANY_INFO } from '../data/companyInfo';
import { CAREER_OPENINGS } from '../data/siteData';

export function Careers() {
  return (
    <>
      <PageHero
        eyebrow="Join Our Team"
        title="Careers at ACE ASSOCIATES"
        subtitle="Build practical engineering expertise in CNC machinery, PLC automation, electrical systems, and industrial retrofitting."
        breadcrumbLabel="Careers"
      />

      {/* Why Work With ACE Associates */}
      <section className="py-16 sm:py-20 bg-white">
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SectionHeading
                eyebrow="Work Culture"
                title="Why Work With ACE ASSOCIATES?"
                subtitle={`Operating since ${COMPANY_INFO.established} in Kolhapur's Gokulshirgaon M.I.D.C., we offer hands-on exposure to real-world industrial automation projects.`}
              />
              <ul className="mt-6 space-y-3 text-sm text-charcoal-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-brand-600"
                    aria-hidden="true"
                  />
                  <span>
                    Direct experience with Special Purpose CNC Machines and retrofitting projects
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-brand-600"
                    aria-hidden="true"
                  />
                  <span>
                    Cross-disciplinary learning across mechanical, electrical, PLC, and software domains
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-brand-600"
                    aria-hidden="true"
                  />
                  <span>
                    Collaborative engineering environment serving established industrial clients
                  </span>
                </li>
              </ul>
            </div>

            {/* Job Openings */}
            <div className="lg:col-span-7">
              <h2 className="text-xl font-bold text-charcoal-950">
                Current Openings
              </h2>
              <p className="mt-1 text-sm text-charcoal-600">
                Sample position placeholders below; you may also submit a general technical application.
              </p>

              <div className="mt-5 space-y-4">
                {CAREER_OPENINGS.map((role) => (
                  <Card key={role.id} hoverable>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="orange">{role.department}</Badge>
                      <span className="text-xs font-medium text-charcoal-500">
                        {role.type}
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-charcoal-950">
                      {role.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-charcoal-600">
                      {role.summary}
                    </p>
                    <div className="mt-3 flex items-center gap-4 text-xs text-charcoal-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                        {role.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Briefcase className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                        {role.type}
                      </span>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Application Form */}
      <section className="py-16 sm:py-20 bg-charcoal-50 border-t border-charcoal-200">
        <Container size="narrow">
          <Card padding="lg">
            <SectionHeading
              eyebrow="Apply Online"
              title="Submit Your Job Application"
              subtitle="Fill in your details and attach your resume (PDF, DOC, or DOCX)."
            />
            <div className="mt-8">
              <CareerApplicationForm />
            </div>
          </Card>
        </Container>
      </section>
    </>
  );
}

export default Careers;
