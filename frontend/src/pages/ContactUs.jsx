import { ExternalLink, Mail, MapPin, Phone, User } from 'lucide-react';
import {
  Card,
  Container,
  PageHero,
  SectionHeading,
} from '../components/common';
import { ContactForm } from '../components/forms';
import { COMPANY_INFO } from '../data/companyInfo';

const MAPS_QUERY = encodeURIComponent(
  'G72/G73, M.I.D.C., Gokulshirgaon, Kolhapur, Maharashtra 416234'
);

export function ContactUs() {
  return (
    <>
      <PageHero
        eyebrow="Get in Touch"
        title="Contact ACE ASSOCIATES"
        subtitle="Reach out to our Kolhapur office for technical discussions, service support, or general enquiries."
        breadcrumbLabel="Contact Us"
      />

      <section className="py-16 sm:py-20 bg-charcoal-50">
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Verified Contact Details */}
            <div className="lg:col-span-5 space-y-6">
              <SectionHeading
                eyebrow="Contact Information"
                title="Office & Workshop"
                subtitle="Connect directly with our team by phone, email, or visit our M.I.D.C. facility."
              />

              <Card className="space-y-5">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <User className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                      Proprietor
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-charcoal-950">
                      {COMPANY_INFO.proprietor}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                      Address
                    </p>
                    <p className="mt-0.5 text-sm leading-relaxed text-charcoal-800">
                      {COMPANY_INFO.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                      Phone Numbers
                    </p>
                    <div className="mt-0.5 flex flex-wrap gap-x-2 gap-y-1 text-sm font-semibold text-charcoal-900">
                      {COMPANY_INFO.phones.map((phone, idx) => (
                        <span key={phone}>
                          <a
                            href={`tel:${phone}`}
                            className="hover:text-brand-600 transition-colors"
                          >
                            {phone}
                          </a>
                          {idx < COMPANY_INFO.phones.length - 1 ? ' /' : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                      Email
                    </p>
                    <a
                      href={`mailto:${COMPANY_INFO.email}`}
                      className="mt-0.5 block break-all text-sm font-semibold text-brand-700 hover:underline"
                    >
                      {COMPANY_INFO.email}
                    </a>
                  </div>
                </div>
              </Card>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-7">
              <Card padding="lg">
                <h2 className="text-xl font-bold text-charcoal-950">
                  Send Us a Message
                </h2>
                <p className="mt-1 text-sm text-charcoal-600">
                  Have a question? Complete the form below and our team will respond.
                </p>
                <div className="mt-6">
                  <ContactForm />
                </div>
              </Card>
            </div>
          </div>

          {/* Google Maps Location Section */}
          <div className="mt-12">
            <Card padding="none" className="overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-charcoal-200 bg-white px-6 py-4">
                <div>
                  <h2 className="text-base font-bold text-charcoal-950">
                    Location Map — M.I.D.C., Gokulshirgaon, Kolhapur
                  </h2>
                  <p className="text-xs text-charcoal-600">
                    {COMPANY_INFO.address}
                  </p>
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${MAPS_QUERY}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
                >
                  Open in Google Maps
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
              <div className="h-80 w-full bg-charcoal-100">
                <iframe
                  title="ACE ASSOCIATES Location Map — M.I.D.C. Gokulshirgaon, Kolhapur"
                  src={`https://maps.google.com/maps?q=${MAPS_QUERY}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </Card>
          </div>
        </Container>
      </section>
    </>
  );
}

export default ContactUs;
