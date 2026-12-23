import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Container, CtaBanner } from '../components/common';
import { CLIENTS } from '../data/clients';

// Adds `is-visible` once per card when it scrolls into view.
function useRevealOnce(cardCount) {
  const cardRefs = useRef([]);

  useEffect(() => {
    const cards = cardRefs.current.filter(Boolean);
    if (cards.length === 0) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cards.forEach((card) => card.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
    );

    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [cardCount]);

  return cardRefs;
}

const SHIROLI_COUNT = CLIENTS.filter((client) =>
  client.location.includes('Shiroli, MIDC'),
).length;
const GOKULSHIRGAON_COUNT = CLIENTS.filter((client) =>
  client.location.includes('Gokulshirgaon'),
).length;

const HERO_STATS = [
  { label: 'Total clients', value: CLIENTS.length },
  { label: 'Shiroli MIDC', value: SHIROLI_COUNT },
  { label: 'Gokulshirgaon', value: GOKULSHIRGAON_COUNT },
  {
    label: 'Other Kolhapur locations',
    value: CLIENTS.length - SHIROLI_COUNT - GOKULSHIRGAON_COUNT,
  },
];

export function Clients() {
  const cardRefs = useRevealOnce(CLIENTS.length);

  return (
    <>
      {/* Hero */}
      <section className="bg-black pb-16 pt-7 text-white">
        <Container className="text-center">
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex items-center justify-center gap-2 text-sm font-medium text-white/75"
          >
            <Link to="/" className="transition-colors hover:text-white">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white" aria-current="page">
              Clients
            </span>
          </nav>

          <h1 className="text-[32px] font-extrabold tracking-tight text-white sm:text-[44px]">
            Industries that work with us
          </h1>

          <p className="mx-auto mt-[10px] max-w-[640px] text-base leading-[1.5] text-white/85">
            Organizations listed in the ACE ASSOCIATES company profile across
            Kolhapur and surrounding industrial estates.
          </p>
        </Container>
      </section>

      <div className="relative z-10 mx-auto -mt-10 w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 divide-x divide-y divide-charcoal-200 overflow-hidden rounded-xl bg-white text-charcoal-950 shadow-[0_18px_45px_-12px_rgba(17,19,21,0.3)] sm:grid-cols-4 sm:divide-y-0">
          {HERO_STATS.map((stat) => (
            <div key={stat.label} className="p-4 text-center">
              <p className="text-[28px] font-extrabold leading-none text-[#c2410c]">
                {stat.value}
              </p>
              <p className="mt-2 text-[13px] font-semibold uppercase leading-snug tracking-[0.1em] text-charcoal-500">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Client grid */}
      <section className="bg-charcoal-50 pb-16 pt-8 sm:pb-20">
        <Container>
          <h2 className="visually-hidden">Organizations We Serve</h2>
          <div className="clients-grid grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CLIENTS.map((client, index) => (
              <div
                key={client.id}
                ref={(element) => {
                  cardRefs.current[index] = element;
                }}
                className="ace-client-reveal"
                style={{
                  '--reveal-delay': `${(index % 4) * 80}ms`,
                  '--reveal-delay-sm': `${(index % 2) * 80}ms`,
                }}
              >
                <div className="ace-client-card" tabIndex={0}>
                  <span className="ace-client-card__serial">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <p className="ace-client-card__name">{client.name}</p>
                  <p className="ace-client-card__location">{client.location}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <CtaBanner phoneLight />
    </>
  );
}

export default Clients;
