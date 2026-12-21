import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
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
import api from '../services/api';

export function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/services');
      const allServices = Array.isArray(response.data?.data?.data)
        ? response.data.data.data
        : [];
      const activeServices = allServices.filter(
        (service) => service && service.isActive !== false
      );
      setServices(activeServices);
    } catch (err) {
      console.error('[Services] Failed to load services:', err);
      setError(err.response?.data?.message || 'Failed to load services');
      setServices([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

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
          {error && (
            <Card padding="md" className="mt-8 border-red-200 bg-red-50 text-red-900">
              <p className="text-sm">{error}</p>
            </Card>
          )}

          <SectionHeading
            eyebrow="Service Divisions"
            title="Six Core Engineering Capabilities"
            subtitle="Select any service below to submit a technical or commercial enquiry."
          />

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
            {loading ? (
              <div className="col-span-2 flex min-h-[300px] items-center justify-center">
                <CheckCircle2 className="h-10 w-10 text-charcoal-400 animate-pulse" aria-hidden="true" />
              </div>
            ) : services.length === 0 ? (
              <Card
                padding="lg"
                className="col-span-2 mt-10 text-center"
              >
                <CheckCircle2
                  className="mx-auto h-10 w-10 text-charcoal-400"
                  aria-hidden="true"
                />
                <h2 className="mt-3 text-lg font-bold text-charcoal-950">
                  No services available yet
                </h2>
                <p className="mt-1 text-sm text-charcoal-600">
                  Please contact us directly for service inquiries.
                </p>
              </Card>
            ) : (
              services.map((service, index) => {
                if (!service) return null;
                return (
                  <Link
                    key={service._id || index}
                    to={`/services/${service.slug || service._id || ''}`}
                    className="block"
                  >
                    <Card
                      padding="none"
                      hoverable
                      className="overflow-hidden flex flex-col"
                    >
                    <div className="relative h-56 w-full overflow-hidden bg-charcoal-900 group">
                      {service.image ? (
                        <img
                          src={service.image.url}
                          alt={service.title || 'Service'}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <IndustrialImage
                          src={null}
                          alt={service.title || 'Service'}
                          className="h-full w-full object-cover"
                        />
                      )}
                      <div className="absolute left-4 top-4">
                        <Badge variant="charcoal">
                          0{index + 1} &bull; Service
                        </Badge>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-6 sm:p-8">
                      <h2 className="text-xl font-bold text-charcoal-950">
                        {service.title || 'Untitled Service'}
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-charcoal-600">
                        {service.shortDescription || 'No description available.'}
                      </p>

                      {service.benefits && service.benefits.length > 0 && (
                        <ul className="mt-5 space-y-2 border-t border-charcoal-100 pt-5 text-sm text-charcoal-700 flex-1">
                          {service.benefits.map((point, benefitIdx) => (
                            <li key={benefitIdx} className="flex items-start gap-2">
                              <CheckCircle2
                                className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
                                aria-hidden="true"
                              />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="mt-6 pt-2">
                        <Button
                          to={`/enquiry?item=${encodeURIComponent(service.title || 'Service')}`}
                          variant="primary"
                          size="sm"
                        >
                          Enquire About {service.title || 'Service'}
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                    </Card>
                    </Link>
                );
              })
            )}
          </div>
        </Container>
      </section>

      <CtaBanner />
    </>
  );
}

export default Services;
