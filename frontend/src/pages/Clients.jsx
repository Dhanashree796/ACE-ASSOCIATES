import { Building2, MapPin } from 'lucide-react';
import {
  Badge,
  Card,
  Container,
  CtaBanner,
  PageHero,
  SectionHeading,
} from '../components/common';
import { CLIENTS_LIST } from '../data/siteData';

export function Clients() {
  return (
    <>
      <PageHero
        eyebrow="List of Our Valued Customers"
        title="Valued Industrial Clients"
        subtitle="Organizations listed in the ACE ASSOCIATES company profile across Kolhapur and surrounding industrial estates."
        breadcrumbLabel="Clients"
      />

      <section className="py-16 sm:py-20 bg-charcoal-50">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Client Directory"
              title="Organizations We Serve"
              subtitle={`All ${CLIENTS_LIST.length} valued customers listed in our company profile.`}
            />
            <Badge variant="charcoal">{CLIENTS_LIST.length} Customers</Badge>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CLIENTS_LIST.map((client) => (
              <Card
                key={client.id}
                hoverable
                className="flex items-start gap-3.5 bg-white"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-400">
                    Sr. No. {String(client.id).padStart(2, '0')}
                  </p>
                  <h2 className="mt-0.5 text-sm font-bold leading-snug text-charcoal-950">
                    {client.name}
                  </h2>
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-charcoal-600">
                    <MapPin
                      className="h-3.5 w-3.5 shrink-0 text-brand-600"
                      aria-hidden="true"
                    />
                    <span>{client.city}</span>
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <CtaBanner />
    </>
  );
}

export default Clients;
