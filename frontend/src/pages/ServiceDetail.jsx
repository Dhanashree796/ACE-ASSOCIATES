import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Container,
  IndustrialImage,
  PageHero,
  SectionHeading,
} from '../components/common';
import api from '../services/api';

export function ServiceDetail() {
  const { slug } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchService = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/services/slug/${slug}`);
      setService(response.data.service);
    } catch (err) {
      setError(err.response?.data?.message || 'Service not found');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchService();
  }, [fetchService]);

  if (loading) {
    return (
      <Container className="py-16">
        <div className="flex min-h-[300px] items-center justify-center">
          <div className="animate-pulse h-10 w-10 rounded-full bg-charcoal-200" />
        </div>
      </Container>
    );
  }

  if (error || !service) {
    return (
      <Container className="py-16">
        <Card padding="lg" className="mt-10 text-center border-red-200 bg-red-50 text-red-900">
          <ArrowLeft className="mx-auto h-10 w-10 text-red-400 mb-3" aria-hidden="true" />
          <h2 className="text-lg font-bold">{error || 'Service not found'}</h2>
          <p className="mt-1 text-sm">
            The service you are looking for does not exist or is no longer available.
          </p>
          <Button
            to="/services"
            variant="primary"
            size="sm"
            className="mt-6"
          >
            Browse Services
          </Button>
        </Card>
      </Container>
    );
  }

  return (
    <>
      <PageHero
        eyebrow="Service Details"
        title={service.title}
        subtitle={service.shortDescription}
        breadcrumbLabel="Services"
      />

      <section className="py-16 sm:py-20 bg-white">
        <Container>
          {error && (
            <div className="mb-8">
              <Card padding="md" className="border-red-200 bg-red-50 text-red-900">
                <p className="text-sm">{error}</p>
              </Card>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Service Image */}
            <div className="lg:col-span-5 space-y-4">
              <div className="aspect-video bg-charcoal-100 rounded-xl overflow-hidden">
                {service.image ? (
                  <img
                    src={service.image.url}
                    alt={service.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <IndustrialImage
                    src={null}
                    alt={service.title}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
            </div>

            {/* Service Details */}
            <div className="lg:col-span-7 space-y-6">
              <h1 className="text-3xl font-bold text-charcoal-950">{service.title}</h1>
              <p className="text-lg leading-relaxed text-charcoal-600">
                {service.fullDescription || service.shortDescription}
              </p>

              {service.benefits && service.benefits.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-charcoal-950 mb-3">
                    Key Benefits
                  </h3>
                  <ul className="space-y-2 text-sm text-charcoal-700">
                    {service.benefits.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {service.process && service.process.length > 0 && (
                <div className="border border-charcoal-200 rounded-lg p-4">
                  <h3 className="text-sm font-semibold text-charcoal-950 mb-3">
                    Our Process
                  </h3>
                  <ol className="space-y-4 text-sm text-charcoal-700">
                    {service.process
                      .slice()
                      .sort((a, b) => (a.step || 0) - (b.step || 0))
                      .map((step) => (
                        <li key={step.step} className="flex gap-3">
                          <span className="shrink-0 w-6 h-6 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center">
                            {step.step}
                          </span>
                          <div>
                            <div className="font-semibold text-charcoal-950">
                              {step.title}
                            </div>
                            <div className="text-charcoal-600">{step.description}</div>
                          </div>
                        </li>
                      ))}
                  </ol>
                </div>
              )}

              <div className="pt-6 border-t border-charcoal-200">
                <Button
                  to={`/enquiry?item=${encodeURIComponent(service.title)}`}
                  variant="primary"
                  size="lg"
                  className="w-full"
                >
                  Enquire About {service.title}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-16 bg-charcoal-50">
        <Container>
          <SectionHeading
            eyebrow="Related Services"
            title="Explore More Services"
          />
          <p className="text-center text-charcoal-600 mt-4 mb-12 text-sm">
            Contact us to discuss how we can support your automation project.
          </p>
          <div className="flex justify-center">
            <Button to="/services" variant="primary" size="sm">
              Browse All Services
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}

export default ServiceDetail;
