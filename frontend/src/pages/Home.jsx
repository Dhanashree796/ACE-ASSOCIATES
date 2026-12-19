import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Cog,
  Cpu,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Container,
  CtaBanner,
  IndustrialImage,
  SectionHeading,
} from '../components/common';
import { COMPANY_INFO } from '../data/companyInfo';
import {
  CLIENTS_LIST,
  GALLERY_ITEMS,
  PRODUCT_CATEGORIES,
  SAMPLE_PRODUCTS,
  SERVICES_DATA,
} from '../data/siteData';

export function Home() {
  const featuredClients = CLIENTS_LIST.slice(0, 8);
  const previewProducts = SAMPLE_PRODUCTS.slice(0, 3);
  const previewGallery = GALLERY_ITEMS.slice(0, 4);

  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-charcoal-950 text-white">
        <Container className="py-16 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <Badge variant="orange" className="mb-4">
                Established {COMPANY_INFO.established} &bull; Kolhapur, Maharashtra
              </Badge>
              <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
                Precision{' '}
                <span className="text-brand-500">Industrial Automation</span>{' '}
                &amp; CNC Solutions
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-charcoal-300 sm:text-lg">
                {COMPANY_INFO.name} delivers Special Purpose CNC Machines, CNC
                Retrofitting, Machine Reconditioning, PLC Installations, and
                Automation Software &amp; Spares for manufacturing industries.
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <Button to="/enquiry" variant="primary" size="lg">
                  Request Business Enquiry
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  to="/services"
                  variant="outline"
                  size="lg"
                  className="border-charcoal-700 bg-charcoal-900 text-white hover:border-brand-500 hover:bg-charcoal-800 hover:text-brand-400"
                >
                  Explore Our Services
                </Button>
              </div>

              <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-charcoal-800 pt-8 sm:grid-cols-3">
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wider text-charcoal-400">
                    Established
                  </dt>
                  <dd className="mt-1 text-2xl font-bold text-white">
                    {COMPANY_INFO.established}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wider text-charcoal-400">
                    Core Services
                  </dt>
                  <dd className="mt-1 text-2xl font-bold text-white">6 Divisions</dd>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <dt className="text-xs font-medium uppercase tracking-wider text-charcoal-400">
                    Valued Customers
                  </dt>
                  <dd className="mt-1 text-2xl font-bold text-brand-400">
                    {CLIENTS_LIST.length} Listed
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-charcoal-800 bg-charcoal-900 shadow-2xl">
                <IndustrialImage
                  src="https://images.unsplash.com/photo-1565043666747-69f6646db940?auto=format&fit=crop&w=1000&q=80"
                  alt="CNC Industrial Automation Machinery"
                  loading="eager"
                  className="h-72 w-full object-cover sm:h-96"
                />
                <div className="border-t border-charcoal-800 bg-charcoal-900/90 px-5 py-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-400">
                    {COMPANY_INFO.tagline}
                  </p>
                  <p className="mt-1 text-sm text-charcoal-200">
                    M.I.D.C., Gokulshirgaon, Kolhapur
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Company Introduction & Experience */}
      <section className="py-16 sm:py-20 bg-white">
        <Container>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <SectionHeading
                eyebrow={`Since ${COMPANY_INFO.established}`}
                title="Engineering Reliability for Manufacturing & Machining"
                subtitle={`Founded in ${COMPANY_INFO.established} under the leadership of Proprietor ${COMPANY_INFO.proprietor}, ${COMPANY_INFO.name} operates from M.I.D.C., Gokulshirgaon, Kolhapur, delivering dependable industrial automation and CNC engineering services.`}
              />
              <ul className="mt-6 space-y-3 text-sm text-charcoal-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-brand-600"
                    aria-hidden="true"
                  />
                  <span>
                    Dedicated expertise in Special Purpose CNC Machines and CNC Retrofitting
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-brand-600"
                    aria-hidden="true"
                  />
                  <span>
                    Complete PLC installations, control panel integration, and automation software
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-brand-600"
                    aria-hidden="true"
                  />
                  <span>
                    Mechanical and electrical automation spares for sustained uptime
                  </span>
                </li>
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button to="/about" variant="secondary">
                  About ACE ASSOCIATES
                </Button>
                <Button to="/company-profile" variant="outline">
                  View Company Profile
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
              <Card hoverable>
                <Award className="h-7 w-7 text-brand-600" aria-hidden="true" />
                <h3 className="mt-3 text-base font-bold text-charcoal-950">
                  Established {COMPANY_INFO.established}
                </h3>
                <p className="mt-1.5 text-sm text-charcoal-600">
                  Over two decades of practical experience in industrial automation and machine upgradation.
                </p>
              </Card>
              <Card hoverable>
                <Cog className="h-7 w-7 text-brand-600" aria-hidden="true" />
                <h3 className="mt-3 text-base font-bold text-charcoal-950">
                  Turnkey CNC &amp; PLC
                </h3>
                <p className="mt-1.5 text-sm text-charcoal-600">
                  Integrated mechanical, electrical, and software engineering under one roof.
                </p>
              </Card>
              <Card hoverable>
                <Building2 className="h-7 w-7 text-brand-600" aria-hidden="true" />
                <h3 className="mt-3 text-base font-bold text-charcoal-950">
                  M.I.D.C. Infrastructure
                </h3>
                <p className="mt-1.5 text-sm text-charcoal-600">
                  Equipped facility at G72/G73, M.I.D.C., Gokulshirgaon, Kolhapur.
                </p>
              </Card>
              <Card hoverable>
                <ShieldCheck className="h-7 w-7 text-brand-600" aria-hidden="true" />
                <h3 className="mt-3 text-base font-bold text-charcoal-950">
                  Trusted by Industry
                </h3>
                <p className="mt-1.5 text-sm text-charcoal-600">
                  Serving leading foundries, automotive, and engineering enterprises across the region.
                </p>
              </Card>
            </div>
          </div>
        </Container>
      </section>

      {/* Services Overview */}
      <section className="py-16 sm:py-20 bg-charcoal-50 border-y border-charcoal-200">
        <Container>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Core Capabilities"
              title="Industrial Automation Services"
              subtitle="Comprehensive engineering solutions covering CNC machinery, PLC control systems, software, and automation spares."
            />
            <Button to="/services" variant="outline" className="shrink-0">
              All Services
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SERVICES_DATA.map((service) => (
              <Card key={service.id} hoverable className="flex flex-col">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <Wrench className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold text-charcoal-950">
                  {service.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-charcoal-600">
                  {service.summary}
                </p>
                <div className="mt-5 pt-4 border-t border-charcoal-100">
                  <Link
                    to={`/enquiry?item=${encodeURIComponent(service.title)}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
                  >
                    Enquire about this service
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Industrial Automation Solutions & Infrastructure */}
      <section className="py-16 sm:py-20 bg-white">
        <Container>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-charcoal-200 shadow-[var(--shadow-card)]">
                <IndustrialImage
                  src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1000&q=80"
                  alt="Industrial PLC and CNC automation panel engineering"
                  className="h-72 w-full object-cover sm:h-80"
                />
              </div>
            </div>
            <div className="lg:col-span-7">
              <SectionHeading
                eyebrow="Infrastructure & Solutions"
                title="Built for Shop-Floor Performance & Longevity"
                subtitle="From custom special purpose machines to legacy machine retrofitting, our infrastructure supports mechanical assembly, electrical panel wiring, PLC programming, and commissioning."
              />
              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-charcoal-200 bg-charcoal-50 p-4">
                  <Cpu className="h-5 w-5 text-brand-600" aria-hidden="true" />
                  <h3 className="mt-2 text-sm font-bold text-charcoal-950">
                    Control &amp; Software Integration
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-charcoal-600">
                    PLC logic, HMI screens, and CNC controller integration engineered for operator clarity.
                  </p>
                </div>
                <div className="rounded-lg border border-charcoal-200 bg-charcoal-50 p-4">
                  <Wrench className="h-5 w-5 text-brand-600" aria-hidden="true" />
                  <h3 className="mt-2 text-sm font-bold text-charcoal-950">
                    Reconditioning &amp; Spares Support
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-charcoal-600">
                    Restoring machine geometry and supplying mechanical and electrical automation spares.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Products Preview */}
      <section className="py-16 sm:py-20 bg-charcoal-50 border-y border-charcoal-200">
        <Container>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Product Catalogue Preview"
              title="Automation Systems & Components"
              subtitle="Sample product categories covering CNC, PLC, electrical, and mechanical automation components."
            />
            <Button to="/products" variant="outline" className="shrink-0">
              Browse Products
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {PRODUCT_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
              <Badge key={cat.id} variant="neutral">
                {cat.label}
              </Badge>
            ))}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {previewProducts.map((product) => (
              <Card key={product.id} padding="none" hoverable className="overflow-hidden flex flex-col">
                <IndustrialImage
                  src={product.image}
                  alt={product.title}
                  className="h-48 w-full object-cover"
                />
                <div className="flex flex-1 flex-col p-6">
                  <Badge variant="orange" className="self-start">
                    {product.categoryLabel}
                  </Badge>
                  <h3 className="mt-3 text-base font-bold text-charcoal-950">
                    {product.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm text-charcoal-600">
                    {product.description}
                  </p>
                  <div className="mt-5">
                    <Button
                      to={`/enquiry?item=${encodeURIComponent(product.title)}`}
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      Send Enquiry
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Featured Clients */}
      <section className="py-16 sm:py-20 bg-white">
        <Container>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Our Clientele"
              title="Valued Industrial Customers"
              subtitle={`Supporting ${CLIENTS_LIST.length} manufacturing, foundry, and engineering organizations listed in our company profile.`}
            />
            <Button to="/clients" variant="outline" className="shrink-0">
              View All {CLIENTS_LIST.length} Clients
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredClients.map((client) => (
              <div
                key={client.id}
                className="flex flex-col justify-center rounded-lg border border-charcoal-200 bg-charcoal-50 px-5 py-4 transition-colors hover:border-brand-400 hover:bg-brand-50/40"
              >
                <p className="text-sm font-semibold text-charcoal-900">
                  {client.name}
                </p>
                <p className="mt-1 text-xs text-charcoal-600">{client.city}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Gallery Preview */}
      <section className="py-16 sm:py-20 bg-charcoal-50 border-t border-charcoal-200">
        <Container>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Gallery Preview"
              title="Machinery, Drives &amp; Automation Spares"
              subtitle="CNC controllers, drives, interlock systems, and industrial automation spares."
            />
            <Button to="/gallery" variant="outline" className="shrink-0">
              Open Gallery
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {previewGallery.map((item) => (
              <Link
                key={item.id}
                to="/gallery"
                className="group overflow-hidden rounded-lg border border-charcoal-200 bg-white shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-elevated)]"
              >
                <div className="h-64 w-full overflow-hidden border-b border-charcoal-100 bg-white p-3">
                  <IndustrialImage
                    src={item.image}
                    alt={item.alt || item.title}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs font-semibold text-brand-600">
                    {item.categoryLabel}
                  </p>
                  <p className="mt-1 text-sm font-bold text-charcoal-900">
                    {item.title}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <CtaBanner />
    </>
  );
}

export default Home;
