import { Building2 } from 'lucide-react';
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
        eyebrow="Our Clientele"
        title="Valued Industrial Clients"
        subtitle="ACE ASSOCIATES is proud to serve leading foundries, engineering firms, and automotive manufacturers."
        breadcrumbLabel="Clients"
      />

      <section className="py-16 sm:py-20 bg-charcoal-50">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Client Directory"
              title="Organizations We Serve"
              subtitle="All 20 industrial clients listed in our company profile."
            />
            <Badge variant="charcoal">{CLIENTS_LIST.length} Clients</Badge>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CLIENTS_LIST.map((client, index) => (
              <Card
                key={client}
                hoverable
                className="flex items-start gap-3.5 bg-white"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-400">
                    Client #{String(index + 1).padStart(2, '0')}
                  </p>
                  <h2 className="mt-0.5 text-sm font-bold leading-snug text-charcoal-950">
                    {client}
                  </h2>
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
