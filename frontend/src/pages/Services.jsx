import { ArrowRight, CheckCircle2 } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Container,
  CtaBanner,
  IndustrialImage,
  PageHero,
  SectionHeading,
} from '../components/common';
import { SERVICES_DATA } from '../data/siteData';

export function Services() {
  return (
    <>
      <PageHero
        eyebrow="What We Do"
        title="Industrial Automation Services"
        subtitle="End-to-end engineering services spanning Special Purpose CNC Machines, Retrofitting, Reconditioning, PLC Installations, Software Development, and Automation Spares."
        breadcrumbLabel="Services"
      />

      <section className="py-16 sm:py-20 bg-charcoal-50">
        <Container>
          <SectionHeading
            eyebrow="Service Divisions"
            title="Six Core Engineering Capabilities"
            subtitle="Select any service below to submit a technical or commercial enquiry."
          />

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
            {SERVICES_DATA.map((service, index) => (
              <Card
                key={service.id}
                padding="none"
                hoverable
                className="overflow-hidden flex flex-col"
              >
                <div className="relative h-56 w-full overflow-hidden bg-charcoal-900">
                  <IndustrialImage
                    src={service.image}
                    alt={service.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute left-4 top-4">
                    <Badge variant="charcoal">
                      0{index + 1} &bull; Service
                    </Badge>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6 sm:p-8">
                  <h2 className="text-xl font-bold text-charcoal-950">
                    {service.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-charcoal-600">
                    {service.summary}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-charcoal-100 pt-5 text-sm text-charcoal-700 flex-1">
                    {service.highlights.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 pt-2">
                    <Button
                      to={`/enquiry?item=${encodeURIComponent(service.title)}`}
                      variant="primary"
                      size="sm"
                    >
                      Enquire About {service.shortTitle}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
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

export default Services;
