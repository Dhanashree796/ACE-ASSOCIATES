import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Factory,
  Layers,
  Mail,
  Phone,
  Settings,
  Target,
  Users,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Container,
  CtaBanner,
  LoadingState,
  PageHero,
  SectionHeading,
} from '../components/common';
import api from '../services/api';

const ACTIVITIES = [
  {
    icon: Factory,
    title: 'Special-Purpose CNC Machines',
    body:
      'Development of special-purpose machines equipped with CNC systems to meet specific industrial and manufacturing requirements.',
  },
  {
    icon: Settings,
    title: 'CNC Retrofitting',
    body:
      'Retrofitting conventional lathes, milling machines and grinding machines with mechanical alterations and advanced CNC controllers.',
  },
  {
    icon: Layers,
    title: 'Reconditioning & Upgradation',
    body:
      'Reconditioning and upgrading NC/CNC machine tools including lathes, milling machines, grinding machines, boring machines and machining centres.',
  },
  {
    icon: Target,
    title: 'PLC Installations',
    body:
      'Installation of Programmable Logic Controllers (PLC) for industrial automation requirements.',
  },
  {
    icon: CheckCircle2,
    title: 'Software Development',
    body:
      'Development of software solutions related to automation requirements.',
  },
  {
    icon: Users,
    title: 'Automation Spares – Sales & Service',
    body:
      'Sales and service of mechanical and electrical spares required for automation systems.',
  },
];

export function CompanyProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/company-profile');
      setProfile(response.data.data.profile || null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load company profile');
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  if (loading) {
    return (
      <>
        <PageHero
          eyebrow="Corporate Overview"
          title="Company Profile"
          subtitle="Comprehensive profile of ACE ASSOCIATES."
          breadcrumbLabel="Company Profile"
        />
        <section className="py-16 sm:py-20 bg-white">
          <Container>
            <div className="flex min-h-[300px] items-center justify-center">
              <LoadingState label="Loading company profile..." />
            </div>
          </Container>
        </section>
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageHero
          eyebrow="Corporate Overview"
          title="Company Profile"
          subtitle="Comprehensive profile of ACE ASSOCIATES."
          breadcrumbLabel="Company Profile"
        />
        <section className="py-16 sm:py-20 bg-white">
          <Container>
            <Card padding="lg" className="mt-10 text-center border-red-200 bg-red-50 text-red-900">
              <p className="text-sm">{error}</p>
            </Card>
          </Container>
        </section>
      </>
    );
  }

  const phones = profile?.phones || [];

  return (
    <>
      <PageHero
        eyebrow="Corporate Overview"
        title="Company Profile"
        subtitle={`Comprehensive profile of ${profile?.name || 'ACE ASSOCIATES'} — ${profile?.tagline || 'Industrial Automation Solution'}.`}
        breadcrumbLabel="Company Profile"
      />

      {error && (
        <section className="py-16 sm:py-20 bg-white">
          <Container>
            <Card padding="lg" className="mt-10 text-center border-red-200 bg-red-50 text-red-900">
              <p className="text-sm">{error}</p>
            </Card>
          </Container>
        </section>
      )}

      {!error && profile && (
        <>
          {/* Introduction */}
          <section className="py-16 sm:py-20 bg-white">
            <Container>
              <SectionHeading
                eyebrow="Introduction"
                title={profile.name || 'ACE ASSOCIATES'}
                subtitle={`Established in ${profile.established || '2005–06'}, ${profile.name || 'ACE ASSOCIATES'} is a Kolhapur-based proprietary firm managed by ${profile.proprietor || 'Mr. Rajiv S. Ghugare'}.`}
              />
              <p className="mt-6 text-sm leading-relaxed text-charcoal-600 sm:text-base">
                {profile.overview ||
                  'With experience in factory automation since 2005, ACE ASSOCIATES focuses on machine tool automation, CNC machine retrofitting, reconditioning and system upgradation, delivering reliable and economical automation solutions.'}
              </p>
            </Container>
          </section>

          {/* History */}
          <section className="py-16 sm:py-20 bg-charcoal-50">
            <Container>
              <SectionHeading
                eyebrow="Our History"
                title="Established in 2005–06"
                subtitle="A proprietary organisation built on factory automation experience since 2005."
              />
              <div className="mt-8 max-w-2xl">
                <p className="text-sm leading-relaxed text-charcoal-600 sm:text-base">
                  {profile.history ||
                    'ACE ASSOCIATES was established in 2005–06 as a proprietary organization. Since 2005, the company has been involved in factory automation, with a focus on machine tools and CNC-related solutions.'}
                </p>
              </div>
            </Container>
          </section>

          {/* Business Activities */}
          <section className="py-16 sm:py-20 bg-white">
            <Container>
              <SectionHeading
                eyebrow="Business Activities"
                title="Industrial Automation & Machine Tool Solutions"
                subtitle="ACE ASSOCIATES undertakes a focused range of automation and machine tool engineering services."
              />
              <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {ACTIVITIES.map((activity, idx) => (
                  <Card
                    key={activity.title}
                    padding="lg"
                    className="hover:shadow-md transition-shadow"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 mb-4">
                      <activity.icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg font-bold text-charcoal-950 mb-2">
                      {activity.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-charcoal-600">
                      {activity.body}
                    </p>
                  </Card>
                ))}
              </div>
            </Container>
          </section>

          {/* Infrastructure & Team */}
          <section className="py-16 sm:py-20 bg-charcoal-50 border-t border-charcoal-200">
            <Container>
              <SectionHeading
                eyebrow="Infrastructure"
                title="Technical Team & Capabilities"
                subtitle="An experienced engineering team supporting machine building, retrofitting, and industrial control integration."
              />
              <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
                <Card padding="lg">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-600 mb-4">
                    <Users className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-charcoal-950 mb-2">
                    Engineering Team
                  </h3>
                  <p className="text-2xl font-bold text-brand-600 mb-1">
                    3 Engineers
                  </p>
                  <p className="text-sm text-charcoal-600">
                    Technical design, CNC programming and automation system integration.
                  </p>
                </Card>
                <Card padding="lg">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-600 mb-4">
                    <Factory className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-charcoal-950 mb-2">
                    Technical Staff
                  </h3>
                  <p className="text-2xl font-bold text-brand-600 mb-1">
                    5 Technicians
                  </p>
                  <p className="text-sm text-charcoal-600">
                    Machine reconditioning, retrofitting and workshop operations.
                  </p>
                </Card>
                <Card padding="lg">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-600 mb-4">
                    <Layers className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-charcoal-950 mb-2">
                    Location
                  </h3>
                  <p className="text-2xl font-bold text-brand-600 mb-1">
                    Gokulshirgaon MIDC
                  </p>
                  <p className="text-sm text-charcoal-600">
                    Kolhapur, Maharashtra – 416234, India.
                  </p>
                </Card>
              </div>
            </Container>
          </section>

          {/* Vision & Goal */}
          <section className="py-20 sm:py-24 bg-brand-25 border-t border-charcoal-200">
            <Container>
              <div className="max-w-3xl mx-auto text-center">
                <SectionHeading
                  eyebrow="Our Goal"
                  title="Leading in Factory & Process Automation"
                  subtitle=""
                  align="center"
                />
                <div className="mt-8">
                  <p className="text-lg leading-relaxed text-charcoal-900 sm:text-xl italic">
                    "{profile.vision ||
                      'To lead in factory and process automation by offering outstanding services to customers in terms of quality, innovation and delivery, consistently satisfying them with the most economical and reliable solutions.'}"
                  </p>
                </div>
              </div>
            </Container>
          </section>

          {/* Contact Information */}
          <section className="py-16 sm:py-20 bg-white">
            <Container>
              <SectionHeading
                eyebrow="Contact Us"
                title="Get in Touch"
                subtitle="Reach out to our engineering team for automation, retrofitting, reconditioning or spares requirements."
              />
              <div className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
                <Card padding="lg">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-charcoal-50 text-charcoal-600">
                      <Mail className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-charcoal-950">Email</h3>
                      <p className="mt-1 text-sm text-charcoal-600 break-all">
                        {profile.email || 'aceassociates2007@rediffmail.com'}
                      </p>
                    </div>
                  </div>
                  <a
                    href={`mailto:${profile.email || 'aceassociates2007@rediffmail.com'}`}
                    className="inline-flex items-center gap-2 border border-brand-600 text-brand-600 text-xs font-semibold px-4 py-2 rounded hover:bg-brand-600 hover:text-white transition-colors"
                  >
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    Send Email
                  </a>
                </Card>

                <Card padding="lg">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-charcoal-50 text-charcoal-600">
                      <Phone className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-charcoal-950">Phone</h3>
                      <p className="mt-1 text-sm text-charcoal-600">
                        {phones.length > 0 ? phones[0] : '+91 9890259717'}
                      </p>
                      {phones.length > 1 && (
                        <p className="mt-1 text-xs text-charcoal-500">
                          {phones[1]}
                        </p>
                      )}
                    </div>
                  </div>
                  <a
                    href={`tel:${phones[0] || '+919890259717'}`.replace(/\s/g, '')}
                    className="inline-flex items-center gap-2 border border-brand-600 text-brand-600 text-xs font-semibold px-4 py-2 rounded hover:bg-brand-600 hover:text-white transition-colors"
                  >
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    Call Now
                  </a>
                </Card>

                <Card padding="lg">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-charcoal-50 text-charcoal-600">
                      <FileText className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-charcoal-950">Office Address</h3>
                      <p className="mt-1 text-sm text-charcoal-600 leading-relaxed">
                        {profile.address ||
                          'C/O Paramount Micronix, G72/G73 M.I.D.C., Gokulshirgaon, Kolhapur, Maharashtra – 416234, India.'}
                      </p>
                    </div>
                  </div>
                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="w-full"
                  >
                    <a href="/enquiry">Submit an Enquiry</a>
                  </Button>
                </Card>
              </div>

              {profile.profilePdf && (
                <Card padding="lg" className="mt-10 border-brand-200 bg-brand-50/40">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                      <FileText className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <Badge variant="orange">Company Profile</Badge>
                      <h3 className="mt-2 text-base font-bold text-charcoal-950">
                        Company Profile PDF
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-charcoal-600">
                        Download the official company profile document.
                      </p>
                      <a
                        href={profile.profilePdf.url}
                        download={profile.profilePdf.originalName}
                        className="mt-4 inline-flex items-center gap-2 border border-brand-600 text-brand-600 text-xs font-semibold px-4 py-2 rounded hover:bg-brand-600 hover:text-white transition-colors"
                      >
                        <FileText className="h-4 w-4" aria-hidden="true" />
                        Download PDF
                      </a>
                    </div>
                    </div>
                  </Card>
                )}
              </Container>
          </section>

          <CtaBanner />
        </>
      )}
    </>
  );
}

export default CompanyProfile;
