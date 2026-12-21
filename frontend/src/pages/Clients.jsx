import { useCallback, useEffect, useState } from 'react';
import { Building2, MapPin } from 'lucide-react';
import {
  Badge,
  Card,
  Container,
  CtaBanner,
  IndustrialImage,
  LoadingState,
  PageHero,
  SectionHeading,
} from '../components/common';
import api from '../services/api';

export function Clients() {
  const [clients, setClients] = useState([]);
  const [industries, setIndustries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [clientsResponse, industriesResponse] = await Promise.all([
        api.get('/clients'),
        api.get('/clients/industries'),
      ]);
      setClients(clientsResponse.data?.data?.data || []);
      setIndustries(industriesResponse.data.industries || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load clients');
      setClients([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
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
            <div className="flex min-h-[300px] items-center justify-center">
              <LoadingState label="Loading clients..." />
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
          eyebrow="List of Our Valued Customers"
          title="Valued Industrial Clients"
          subtitle="Organizations listed in the ACE ASSOCIATES company profile across Kolhapur and surrounding industrial estates."
          breadcrumbLabel="Clients"
        />
        <section className="py-16 sm:py-20 bg-charcoal-50">
          <Container>
            <Card padding="lg" className="mt-10 text-center border-red-200 bg-red-50 text-red-900">
              <p className="text-sm">{error}</p>
            </Card>
          </Container>
        </section>
      </>
    );
  }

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
          {error && (
            <Card padding="md" className="mt-8 border-red-200 bg-red-50 text-red-900">
              <p className="text-sm">{error}</p>
            </Card>
          )}

          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Client Directory"
              title="Organizations We Serve"
              subtitle={`All ${clients.length} valued customers listed in our company profile.`}
            />
            <Badge variant="charcoal">{clients.length} Customers</Badge>
          </div>

          {clients.length === 0 ? (
            <Card padding="lg" className="mt-10 text-center">
              <Building2
                className="mx-auto h-10 w-10 text-charcoal-400"
                aria-hidden="true"
              />
              <h2 className="mt-3 text-lg font-bold text-charcoal-950">
                No clients available yet
              </h2>
              <p className="mt-1 text-sm text-charcoal-600">
                Please check back soon for our client directory.
              </p>
            </Card>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {clients.map((client, index) => (
                <Card
                  key={client._id}
                  hoverable
                  className="flex items-start gap-3.5 bg-white"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    {client.logo ? (
                      <img
                        src={client.logo.url}
                        alt={client.companyName}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <Building2 className="h-5 w-5" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-400">
                      Sr. No. {String(index + 1).padStart(2, '0')}
                    </p>
                    <h2 className="mt-0.5 text-sm font-bold leading-snug text-charcoal-950">
                      {client.companyName}
                    </h2>
                    {client.industry && (
                      <p className="mt-1.5 flex items-center gap-1 text-xs text-charcoal-600">
                        <MapPin
                          className="h-3.5 w-3.5 shrink-0 text-brand-600"
                          aria-hidden="true"
                        />
                        <span>{client.industry}</span>
                      </p>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </Container>
      </section>

      <CtaBanner />
    </>
  );
}

export default Clients;
