import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, FileText, Info } from 'lucide-react';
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

export function CompanyProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/company-profile');
      setProfile(response.data.profile || null);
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
  const values = profile?.values || [];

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
          <section className="py-16 sm:py-20 bg-white">
            <Container>
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <SectionHeading
                    eyebrow="Introduction"
                    title={profile.name || 'ACE ASSOCIATES'}
                    subtitle={`Established in ${profile.established || '—'}, ${profile.name || 'ACE ASSOCIATES'} is an industrial automation enterprise based in ${profile.address || 'Gokulshirgaon M.I.D.C., Kolhapur, Maharashtra'}.`}
                  />
                  <p className="mt-4 text-sm leading-relaxed text-charcoal-600 sm:text-base">
                    Under the proprietorship of {profile.proprietor || '—'}, the
                    organization focuses on providing end-to-end engineering
                    solutions for CNC machinery, PLC-based industrial automation,
                    machine reconditioning, and automation spares.
                  </p>

                  {profile.overview && (
                    <>
                      <h3 className="mt-8 text-lg font-bold text-charcoal-950">
                        Company Overview
                      </h3>
                      <p className="mt-4 text-sm leading-relaxed text-charcoal-600">
                        {profile.overview}
                      </p>
                    </>
                  )}

                  {profile.history && (
                    <>
                      <h3 className="mt-8 text-lg font-bold text-charcoal-950">
                        History
                      </h3>
                      <p className="mt-4 text-sm leading-relaxed text-charcoal-600">
                        {profile.history}
                      </p>
                    </>
                  )}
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
                          {profile.name || '—'}
                        </dd>
                      </div>
                      <div className="py-3 flex justify-between gap-4">
                        <dt className="font-medium text-charcoal-500">Tagline</dt>
                        <dd className="font-semibold text-charcoal-900 text-right">
                          {profile.tagline || '—'}
                        </dd>
                      </div>
                      <div className="py-3 flex justify-between gap-4">
                        <dt className="font-medium text-charcoal-500">Established</dt>
                        <dd className="font-semibold text-charcoal-900 text-right">
                          {profile.established || '—'}
                        </dd>
                      </div>
                      <div className="py-3 flex justify-between gap-4">
                        <dt className="font-medium text-charcoal-500">Proprietor</dt>
                        <dd className="font-semibold text-charcoal-900 text-right">
                          {profile.proprietor || '—'}
                        </dd>
                      </div>
                      <div className="py-3">
                        <dt className="font-medium text-charcoal-500">Address</dt>
                        <dd className="mt-1 font-medium text-charcoal-900">
                          {profile.address || '—'}
                        </dd>
                      </div>
                      <div className="py-3">
                        <dt className="font-medium text-charcoal-500">Phone</dt>
                        <dd className="mt-1 font-medium text-charcoal-900">
                          {phones.length > 0 ? phones.join(' / ') : '—'}
                        </dd>
                      </div>
                      <div className="py-3">
                        <dt className="font-medium text-charcoal-500">Email</dt>
                        <dd className="mt-1 font-medium text-charcoal-900 break-all">
                          {profile.email || '—'}
                        </dd>
                      </div>
                    </dl>
                  </Card>

                  {profile.profilePdf && (
                    <Card padding="lg" className="border-brand-200 bg-brand-50/40">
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
                </div>
              </div>
            </Container>
          </section>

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
                    CNC & Special Purpose Engineering
                  </h3>
                  <p className="mt-2 text-sm text-charcoal-600">
                    Design, assembly, and commissioning of special purpose CNC
                    machines and retrofitting of existing machine tools.
                  </p>
                </Card>
                <Card>
                  <h3 className="text-base font-bold text-charcoal-950">
                    PLC, Controls & Software
                  </h3>
                  <p className="mt-2 text-sm text-charcoal-600">
                    Control cabinet wiring, PLC installations, and custom automation
                    software development for reliable shop-floor operation.
                  </p>
                </Card>
                <Card>
                  <h3 className="text-base font-bold text-charcoal-950">
                    Workshop & Spares Support
                  </h3>
                  <p className="mt-2 text-sm text-charcoal-600">
                    M.I.D.C. Gokulshirgaon infrastructure for machine reconditioning
                    and mechanical & electrical automation spares supply.
                  </p>
                </Card>
              </div>
            </Container>
          </section>

          <CtaBanner />
        </>
      )}
    </>
  );
}

export default CompanyProfile;
