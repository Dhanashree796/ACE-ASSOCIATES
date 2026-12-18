import { useSearchParams } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import {
  Card,
  Container,
  PageHero,
  SectionHeading,
} from '../components/common';
import { EnquiryForm } from '../components/forms';
import { COMPANY_INFO } from '../data/companyInfo';

export function Enquiry() {
  const [searchParams] = useSearchParams();
  const initialInterest = searchParams.get('item') || '';

  return (
    <>
      <PageHero
        eyebrow="Business Enquiry"
        title="Request a Technical or Commercial Quote"
        subtitle="Share your CNC, PLC, retrofitting, reconditioning, or automation spares requirement."
        breadcrumbLabel="Enquiry"
      />

      <section className="py-16 sm:py-20 bg-charcoal-50">
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <Card padding="lg">
                <SectionHeading
                  eyebrow="Enquiry Form"
                  title="Tell Us About Your Requirement"
                  subtitle="Complete the fields below and our engineering team will review your project details."
                />
                <div className="mt-8">
                  <EnquiryForm initialInterest={initialInterest} />
                </div>
              </Card>
            </div>

            <div className="lg:col-span-4 space-y-6">
              <Card padding="lg" className="bg-charcoal-950 text-white border-charcoal-800">
                <h2 className="text-lg font-bold text-white">
                  Direct Contact
                </h2>
                <p className="mt-2 text-sm text-charcoal-300">
                  Prefer speaking directly with {COMPANY_INFO.name}? Reach us
                  using the verified details below.
                </p>

                <ul className="mt-6 space-y-4 text-sm text-charcoal-200">
                  <li className="flex items-start gap-3">
                    <Phone
                      className="mt-0.5 h-4 w-4 shrink-0 text-brand-400"
                      aria-hidden="true"
                    />
                    <div className="space-y-1">
                      {COMPANY_INFO.phones.map((phone) => (
                        <a
                          key={phone}
                          href={`tel:${phone}`}
                          className="block font-semibold hover:text-brand-400"
                        >
                          {phone}
                        </a>
                      ))}
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Mail
                      className="mt-0.5 h-4 w-4 shrink-0 text-brand-400"
                      aria-hidden="true"
                    />
                    <a
                      href={`mailto:${COMPANY_INFO.email}`}
                      className="break-all font-semibold hover:text-brand-400"
                    >
                      {COMPANY_INFO.email}
                    </a>
                  </li>
                  <li className="flex items-start gap-3">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-brand-400"
                      aria-hidden="true"
                    />
                    <span className="text-charcoal-300">
                      {COMPANY_INFO.address}
                    </span>
                  </li>
                </ul>
              </Card>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

export default Enquiry;
