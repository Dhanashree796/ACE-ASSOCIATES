import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import {
  COMPANY_INFO,
  FOOTER_QUICK_LINKS,
  FOOTER_SERVICE_LINKS,
} from '../../data/companyInfo';
import { BrandLogo, Container } from '../common';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-charcoal-950 text-charcoal-200 border-t-4 border-brand-600">
      <Container className="py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Company Introduction */}
          <div className="space-y-4">
            <Link to="/" className="inline-block rounded-md">
              <BrandLogo variant="light" />
            </Link>
            <p className="text-sm leading-relaxed text-charcoal-300">
              {COMPANY_INFO.name} — {COMPANY_INFO.tagline}. Established in{' '}
              {COMPANY_INFO.established}, led by Proprietor{' '}
              {COMPANY_INFO.proprietor}.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              Quick Links
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {FOOTER_QUICK_LINKS.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-charcoal-300 transition-colors hover:text-brand-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services & Solutions */}
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              Solutions
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {FOOTER_SERVICE_LINKS.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-charcoal-300 transition-colors hover:text-brand-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              Contact Us
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-charcoal-300">
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand-500"
                  aria-hidden="true"
                />
                <span>{COMPANY_INFO.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand-500"
                  aria-hidden="true"
                />
                <div className="flex flex-wrap gap-x-2 gap-y-1">
                  {COMPANY_INFO.phones.map((phone, idx) => (
                    <span key={phone}>
                      <a
                        href={`tel:${phone}`}
                        className="transition-colors hover:text-brand-400"
                      >
                        {phone}
                      </a>
                      {idx < COMPANY_INFO.phones.length - 1 ? ' /' : ''}
                    </span>
                  ))}
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand-500"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${COMPANY_INFO.email}`}
                  className="break-all transition-colors hover:text-brand-400"
                >
                  {COMPANY_INFO.email}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </Container>

      <div className="border-t border-charcoal-800 bg-charcoal-950">
        <Container className="flex flex-col items-center justify-between gap-2 py-5 text-xs text-charcoal-400 sm:flex-row">
          <p>
            &copy; {COMPANY_INFO.established.split('–')[0]}–{currentYear}{' '}
            {COMPANY_INFO.name}. All rights reserved.
          </p>
          <p>{COMPANY_INFO.tagline}</p>
        </Container>
      </div>
    </footer>
  );
}

export default Footer;
