import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Boxes,
  Building2,
  Check,
  CheckCircle2,
  CircuitBoard,
  Cog,
  Cpu,
  MonitorCog,
  RefreshCcw,
  Settings2,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import {
  Badge,
  Button,
  Container,
  CtaBanner,
  IndustrialImage,
  SectionHeading,
} from '../components/common';
import { CLIENTS } from '../data/clients';
import { COMPANY_INFO } from '../data/companyInfo';
import {
  GALLERY_ITEMS,
  SAMPLE_PRODUCTS,
  SERVICES_DATA,
} from '../data/siteData';
import heroBg from '../assets/hero/hero-bg.png';

const FEATURE_CARDS = [
  {
    icon: Award,
    title: `Established ${COMPANY_INFO.established}`,
    description:
      'Over two decades of practical experience in industrial automation and machine upgradation.',
  },
  {
    icon: Cog,
    title: 'Turnkey CNC & PLC',
    description:
      'Integrated mechanical, electrical, and software engineering under one roof.',
  },
  {
    icon: Building2,
    title: 'M.I.D.C. Infrastructure',
    description:
      'Equipped facility at G72/G73, M.I.D.C., Gokulshirgaon, Kolhapur.',
  },
  {
    icon: ShieldCheck,
    title: 'Trusted by Industry',
    description:
      'Serving leading foundries, automotive, and engineering enterprises across the region.',
  },
];

const SERVICE_ICONS = {
  'special-purpose-cnc': Settings2,
  'cnc-retrofitting': Wrench,
  'reconditioning-upgradation': RefreshCcw,
  'plc-installations': CircuitBoard,
  'software-development': MonitorCog,
  'automation-spares': Boxes,
};

const PRODUCT_ICONS = {
  cnc: Settings2,
  plc: CircuitBoard,
  electrical: Cpu,
  mechanical: Cog,
};

const ABOUT_HEADING = 'Engineering Reliability For Manufacturing & Machining.';

function ClientCard({ client }) {
  return (
    <div className="ace-client-card">
      <p className="ace-client-card__name">{client.name}</p>
      <p className="ace-client-card__location">{client.location}</p>
    </div>
  );
}

function ClientMarqueeRow({ clients, direction }) {
  return (
    <div className="ace-clients-marquee">
      <div className={`ace-clients-marquee__track ace-clients-marquee__track--${direction}`}>
        <div className="ace-clients-marquee__group">
          {clients.map((client) => (
            <ClientCard key={client.id} client={client} />
          ))}
        </div>
        <div className="ace-clients-marquee__group" aria-hidden="true">
          {clients.map((client) => (
            <ClientCard key={client.id} client={client} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function Home() {
  const [aboutHeadingText, setAboutHeadingText] = useState('');
  const previewProducts = SAMPLE_PRODUCTS.slice(0, 3);
  const previewGallery = GALLERY_ITEMS.slice(0, 4);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setAboutHeadingText(ABOUT_HEADING);
      return;
    }

    const heading = document.querySelector('.ace-about-title');
    if (!heading) return;

    let hasStarted = false;
    let intervalId;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || hasStarted) return;

        hasStarted = true;
        let characterIndex = 0;
        intervalId = window.setInterval(() => {
          characterIndex += 1;
          setAboutHeadingText(ABOUT_HEADING.slice(0, characterIndex));

          if (characterIndex >= ABOUT_HEADING.length) {
            window.clearInterval(intervalId);
          }
        }, 35);
      },
      { threshold: 0.35 },
    );

    observer.observe(heading);
    return () => {
      observer.disconnect();
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    const items = Array.from(
      document.querySelectorAll('.reveal-right, .reveal-up'),
    );
    if (items.length === 0) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) {
      items
        .filter((el) => el.classList.contains('reveal-up'))
        .forEach((el) => el.classList.add('is-visible'));
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const shouldReveal = entry.target.classList.contains('reveal-right')
            ? entry.intersectionRatio >= 0.15
            : entry.isIntersecting;
          entry.target.classList.toggle('is-visible', shouldReveal);
        });
      },
      { threshold: [0.18, 0.5] },
    );

    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* Hero Section */}
      <section className="relative isolate overflow-hidden bg-[#0a0a0a] text-white">
        <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
          <div
            className="hero-bg-zoom absolute inset-0"
            style={{
              backgroundImage: `url(${heroBg})`,
              backgroundSize: 'cover',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'center center',
            }}
          />
          <div className="absolute inset-0 bg-black/62" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.38)_0%,rgba(0,0,0,0.18)_38%,rgba(0,0,0,0.55)_100%)]" />
        </div>

        <Container className="relative flex min-h-[calc(100svh-5.3125rem)] items-center justify-center pb-28 pt-10 sm:pb-32 sm:pt-12 lg:pb-56 lg:pt-10">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-center text-center">
            <p className="hero-anim-fade inline-flex items-center justify-center gap-4 text-[11px] font-semibold uppercase tracking-[0.32em] text-brand-400 sm:text-xs [animation-delay:120ms]">
              <span className="hidden h-px w-10 bg-brand-500/90 sm:block" aria-hidden="true" />
              <span>
                Established {COMPANY_INFO.established} &bull; Kolhapur, Maharashtra
              </span>
              <span className="hidden h-px w-10 bg-brand-500/90 sm:block" aria-hidden="true" />
            </p>

            <h1 className="hero-anim-slide mt-5 max-w-5xl text-[clamp(2rem,4.8vw,3.9rem)] font-extrabold leading-[1.06] tracking-[-0.02em] text-white sm:mt-6 [animation-delay:260ms]">
              <span className="block">Precision <span className="text-brand-500">Industrial</span></span>
              <span className="mt-1 block">Automation &amp; CNC Solutions</span>
            </h1>

            <p className="hero-anim-fade-up mx-auto mt-5 max-w-3xl text-[15px] leading-7 text-charcoal-100/90 sm:mt-6 sm:text-lg sm:leading-8 [animation-delay:460ms]">
              {COMPANY_INFO.name} delivers Special Purpose CNC Machines, CNC
              Retrofitting, Machine Reconditioning, PLC Installations, and
              Automation Software &amp; Spares for manufacturing industries.
            </p>

            <div className="hero-anim-fade-up mt-8 flex w-full flex-col items-center justify-center gap-4 sm:mt-9 sm:w-auto sm:flex-row sm:gap-5 [animation-delay:620ms]">
              <Link
                to="/enquiry"
                className="group inline-flex min-h-[52px] w-full items-center justify-between gap-4 rounded-none border border-brand-500 bg-brand-600 px-6 py-3 text-[13px] font-semibold uppercase tracking-[0.14em] text-white shadow-[0_10px_30px_rgba(234,88,12,0.18)] transition-all duration-300 hover:-translate-y-1 hover:bg-brand-500 hover:shadow-[0_18px_40px_rgba(234,88,12,0.32)] sm:w-auto sm:min-w-[270px] sm:px-7"
              >
                <span>Request Business Enquiry</span>
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-white/25 bg-white/10 transition-all duration-300 group-hover:translate-x-1 group-hover:bg-white/15">
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </span>
              </Link>

              <Link
                to="/services"
                className="group inline-flex min-h-[52px] w-full items-center justify-between gap-4 rounded-none border border-white/70 bg-white/[0.02] px-6 py-3 text-[13px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-[2px] transition-all duration-300 hover:-translate-y-1 hover:border-brand-400 hover:bg-white/[0.07] sm:w-auto sm:min-w-[240px] sm:px-7"
              >
                <span>Explore Our Services</span>
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-white/25 bg-white/[0.04] transition-all duration-300 group-hover:translate-x-1 group-hover:border-brand-400 group-hover:text-brand-400">
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </span>
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* Feature Highlights (Thermafield-style cards) */}
      <section className="relative z-20 -mt-20 sm:-mt-28 lg:-mt-40">
        <Container>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {FEATURE_CARDS.map((card, index) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="reveal-right"
                  style={{ '--reveal-delay': `${index * 200}ms` }}
                >
                  <div className="ace-feature-card group">
                    <div className="ace-feature-card__inner">
                      <div className="ace-feature-card__icon" aria-hidden="true">
                        <Icon />
                      </div>
                      <h3 className="ace-feature-card__title">{card.title}</h3>
                      <p className="ace-feature-card__desc">{card.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Company Introduction & Experience (Thermafield-inspired About section) */}
      <section className="bg-white pb-16 pt-20 sm:pb-20 sm:pt-24 lg:py-14">
        <Container>
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="reveal-up" style={{ '--reveal-delay': '80ms' }}>
              <div className="ace-about-image-wrap">
                <IndustrialImage
                  src="https://images.unsplash.com/photo-1565043666747-69f6646db940?auto=format&fit=crop&w=1200&q=80"
                  alt="CNC machining and industrial automation at ACE ASSOCIATES"
                  className="h-[340px] w-full object-cover sm:h-[440px] lg:h-[500px]"
                />
              </div>
            </div>

            <div className="reveal-up" style={{ '--reveal-delay': '180ms' }}>
              <p className="ace-about-eyebrow">Since {COMPANY_INFO.established}</p>

              <h2 className="ace-about-title">
                <span className="ace-about-title__measure" aria-hidden="true">
                  {ABOUT_HEADING}
                </span>
                <span className="ace-about-title__typed" aria-hidden="true">
                  {aboutHeadingText}
                </span>
                <span className="visually-hidden">{ABOUT_HEADING}</span>
              </h2>

              <p className="ace-about-text">
                Founded in {COMPANY_INFO.established} under the leadership of Proprietor{' '}
                {COMPANY_INFO.proprietor}, {COMPANY_INFO.name} operates from M.I.D.C.,
                Gokulshirgaon, Kolhapur. We deliver dependable industrial automation and
                CNC engineering services, combining practical shop-floor expertise with
                robust mechanical, electrical, and control-system integration.
              </p>

              <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-5 bg-brand-50 p-5 sm:grid-cols-2 lg:mt-6 lg:gap-y-3">
                <ul className="ace-about-list">
                  <li>
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white" aria-hidden="true">
                      <Check className="h-4 w-4" strokeWidth={3} />
                    </span>
                    <span>Special Purpose CNC Machines</span>
                  </li>
                  <li>
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white" aria-hidden="true">
                      <Check className="h-4 w-4" strokeWidth={3} />
                    </span>
                    <span>CNC Retrofitting &amp; Upgradation</span>
                  </li>
                  <li>
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white" aria-hidden="true">
                      <Check className="h-4 w-4" strokeWidth={3} />
                    </span>
                    <span>PLC Installations &amp; Control Panels</span>
                  </li>
                </ul>
                <ul className="ace-about-list">
                  <li>
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white" aria-hidden="true">
                      <Check className="h-4 w-4" strokeWidth={3} />
                    </span>
                    <span>Machine Reconditioning</span>
                  </li>
                  <li>
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white" aria-hidden="true">
                      <Check className="h-4 w-4" strokeWidth={3} />
                    </span>
                    <span>Industrial Automation Software</span>
                  </li>
                  <li>
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white" aria-hidden="true">
                      <Check className="h-4 w-4" strokeWidth={3} />
                    </span>
                    <span>Mechanical &amp; Electrical Spares</span>
                  </li>
                </ul>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-4 lg:mt-6">
                <Button
                  to="/about"
                  variant="primary"
                  className="min-h-[52px] w-[181px] hover:!bg-charcoal-950 active:!bg-charcoal-950 hover:!border-charcoal-950 active:!border-charcoal-950"
                >
                  More About Us
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button to="/company-profile" variant="outline" className="min-h-[52px]">
                  View Company Profile
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Services Overview */}
      <section className="ace-services-section py-16 sm:py-20 lg:py-24">
        <Container>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="ace-about-eyebrow">Core Capabilities</p>
              <h2 className="ace-about-title mt-5">
                Industrial Automation Services
              </h2>
              <p className="mt-5 max-w-2xl text-[17px] leading-8 text-[#5c6570]">
                Comprehensive engineering solutions covering CNC machinery, PLC
                control systems, industrial software, and automation spares.
              </p>
            </div>
            <div className="shrink-0">
              <Link
                to="/services"
                className="group inline-flex min-h-[52px] items-center gap-4 border border-charcoal-900 bg-transparent px-7 py-3 text-[13px] font-semibold uppercase tracking-[0.14em] text-charcoal-900 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-600 hover:bg-brand-600 hover:text-white"
              >
                <span>All Services</span>
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-current/25 transition-transform duration-300 group-hover:translate-x-1">
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </span>
              </Link>
            </div>
          </div>

          <div className="reveal-right mt-12" style={{ '--reveal-delay': '40ms' }}>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {SERVICES_DATA.map((service, index) => {
                const Icon = SERVICE_ICONS[service.id] || Wrench;
                  return (
                    <article key={service.id} className="ace-service-card" style={{ '--reveal-delay': `${index * 80}ms` }}>
                    <div className="ace-service-card__inner">
                      <div className="ace-service-card__top">
                        <div className="ace-service-card__icon" aria-hidden="true">
                          <Icon />
                        </div>
                      </div>

                      <h3 className="ace-service-card__title">
                        <Link to={`/services/${service.id}`}>{service.title}</Link>
                      </h3>

                      <p className="ace-service-card__desc">{service.summary}</p>

                      <div className="ace-service-card__footer">
                        <Link
                          to={`/enquiry?item=${encodeURIComponent(service.title)}`}
                          className="ace-service-card__link"
                        >
                          <span>Enquire Now</span>
                          <span className="ace-service-card__link-icon" aria-hidden="true">
                            <ArrowRight />
                          </span>
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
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
      <section className="ace-product-range pt-8 pb-8 sm:pt-10 sm:pb-8 lg:pt-12 lg:pb-10">
        <div className="ace-product-range__pattern" aria-hidden="true" />
        <Container className="relative z-10">
          <div className="ace-product-range__header">
            <p className="ace-product-range__eyebrow">Our Product Range</p>
            <h2 className="ace-product-range__title">
              Engineered for <span>Industrial Performance</span>
            </h2>
            <p className="ace-product-range__subtitle">
              
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:mt-14 lg:gap-7">
            {previewProducts.map((product, index) => {
              const Icon = PRODUCT_ICONS[product.category] || Boxes;

              return (
                <article
                  key={product.id}
                  className="ace-product-card reveal-up"
                  style={{ '--reveal-delay': `${index * 140}ms` }}
                >
                  <div className="ace-product-card__image">
                    <IndustrialImage
                      src={product.image}
                      alt={product.title}
                      className="h-48 w-full object-cover"
                    />
                    <span className="ace-product-card__icon" aria-hidden="true">
                      <Icon />
                    </span>
                  </div>
                  <div className="ace-product-card__body">
                    <Badge variant="orange" className="self-center">
                      {product.categoryLabel}
                    </Badge>
                    <h3 className="ace-product-card__title">{product.title}</h3>
                    <p className="ace-product-card__description">
                      {product.description}
                    </p>
                    <Link
                      to={`/enquiry?item=${encodeURIComponent(product.title)}`}
                      className="ace-product-card__link"
                    >
                      <span>Send Enquiry</span>
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="mt-8 flex justify-center">
            <Button to="/products" variant="outline">
              Browse Products
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Container>
      </section>

      {/* Valued Industrial Customers */}
      <section className="ace-clients-section py-16 sm:py-20">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-600">
              <span
                className="inline-block h-1.5 w-4 rounded-full bg-brand-600"
                aria-hidden="true"
              />
              Our Clientele
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-charcoal-950 sm:text-3xl">
              Valued Industrial Customers
            </h2>
            <p className="mt-3 text-base leading-relaxed text-charcoal-600">
              Supporting {CLIENTS.length} manufacturing, foundry and engineering organizations
            </p>
          </div>

          <div className="mt-10 space-y-4">
            <ClientMarqueeRow clients={CLIENTS.slice(0, 10)} direction="left" />
            <ClientMarqueeRow clients={CLIENTS.slice(10, 20)} direction="right" />
          </div>

          <div className="mt-8 flex justify-center">
            <Button to="/clients" variant="outline">
              View all {CLIENTS.length} clients
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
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

      <CtaBanner phoneLight />
    </>
  );
}

export default Home;
