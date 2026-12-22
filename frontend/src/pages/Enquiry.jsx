import { useSearchParams } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import {
  Button,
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

            <div className="lg:col-span-4">
              <div className="overflow-hidden rounded-2xl border border-[#e8ddd5] bg-white shadow-[var(--shadow-card)]">
                <div className="bg-[#c2410c] px-7 py-7 sm:px-8 sm:py-8">
                  <h2 className="text-lg font-bold leading-snug text-white">
                    Direct Contact
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-white">
                    Prefer speaking directly with {COMPANY_INFO.name}? Reach us
                    using the verified details below.
                  </p>
                </div>

                <div className="px-7 py-6 sm:px-8">
                  <ul className="divide-y divide-[#ece2da]">
                    <li className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fff1e8] text-[#c2410c]">
                        <Phone
                          className="h-5 w-5"
                          aria-hidden="true"
                        />
                      </span>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-[#5b6270]">
                          Phone
                        </p>
                        <div className="mt-1 space-y-1">
                          {COMPANY_INFO.phones.map((phone) => (
                            <a
                              key={phone}
                              href={`tel:${phone}`}
                              className="block text-sm font-semibold text-[#17202c] transition-colors hover:text-[#c2410c]"
                            >
                              {phone}
                            </a>
                          ))}
                        </div>
                      </div>
                    </li>

                    <li className="flex items-start gap-4 py-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fff1e8] text-[#c2410c]">
                        <Mail
                          className="h-5 w-5"
                          aria-hidden="true"
                        />
                      </span>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-[#5b6270]">
                          Email
                        </p>
                        <a
                          href={`mailto:${COMPANY_INFO.email}`}
                          className="mt-1 block text-sm font-semibold break-all text-[#17202c] transition-colors hover:text-[#c2410c]"
                        >
                          {COMPANY_INFO.email}
                        </a>
                      </div>
                    </li>

                    <li className="flex items-start gap-4 py-4 last:pb-0">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fff1e8] text-[#c2410c]">
                        <MapPin
                          className="h-5 w-5"
                          aria-hidden="true"
                        />
                      </span>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-[#5b6270]">
                          Address
                        </p>
                        <p className="mt-1 text-sm font-semibold leading-relaxed text-[#17202c]">
                          {COMPANY_INFO.address}
                        </p>
                      </div>
                    </li>
                  </ul>

                  <Button
                    href={`tel:${COMPANY_INFO.phones[0]}`}
                    variant="outline"
                    size="lg"
                    className="mt-6 w-full"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    Call now
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

export default Enquiry;
