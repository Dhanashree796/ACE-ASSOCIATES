import { Fragment, useEffect } from 'react';
import { Award, Building2, Compass, Target, Users } from 'lucide-react';
import { Container, CtaBanner, PageHero } from '../components/common';
import { COMPANY_INFO } from '../data/companyInfo';
import heroBg from '../assets/hero/hero-bg.png';
import cncLatheLeft from '../assets/about/cnc-lathe-left.jpg';
import automationPanelRight from '../assets/about/automation-panel-right.jpg';

const COMPANY_HEADLINE = 'Industrial Automation & CNC Engineering Since 2005–06.';

function renderHeadingWords(text) {
  let charIndex = 0;

  return text.split(' ').map((word, wordIndex) => (
    <Fragment key={`${word}-${wordIndex}`}>
      <span className="ace-heading-word">
        {Array.from(word).map((char) => (
          <span
            className="ace-heading-char"
            style={{ '--char-index': charIndex++ }}
            key={`${char}-${charIndex}`}
          >
            {char}
          </span>
        ))}
      </span>
      {wordIndex < text.split(' ').length - 1 ? ' ' : null}
    </Fragment>
  ));
}

export function AboutUs() {
  useEffect(() => {
    const cards = Array.from(
      document.querySelectorAll('.ace-about-highlight.reveal-up'),
    );
    const companyItems = Array.from(
      document.querySelectorAll('.ace-company-reveal'),
    );
    const allItems = [...cards, ...companyItems];
    if (allItems.length === 0) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      allItems.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observers = [];

    if (cards.length > 0) {
      const cardObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            cardObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.65 },
      );
      cards.forEach((card) => cardObserver.observe(card));
      observers.push(cardObserver);
    }

    if (companyItems.length > 0) {
      const companyObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
            } else {
              entry.target.classList.remove('is-visible');
            }
          });
        },
        { threshold: 0.2 },
      );
      companyItems.forEach((el) => companyObserver.observe(el));
      observers.push(companyObserver);
    }

    return () => observers.forEach((observer) => observer.disconnect());
  }, []);

  return (
    <>
      <PageHero
        title="About Us"
        breadcrumbLabel="About Us"
        backgroundImage={heroBg}
        align="center"
      />

      {/* Vision, Mission, Business Goals (ThermaField icon-box style) */}
      <section
        aria-label="Vision, mission, and business goals"
        className="ace-about-cards-section"
      >
        <Container>
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-[18px] md:grid-cols-3">
            <article
              className="ace-about-highlight reveal-up"
              style={{ '--reveal-delay': '250ms' }}
            >
              <div className="ace-ib7 h-full">
                <div className="ace-ib7__inner">
                  <div className="ace-ib7__icon" aria-hidden="true">
                    <Compass />
                  </div>
                  <h3 className="ace-ib7__title">Our Vision</h3>
                  <p className="ace-ib7__desc">
                    To be a trusted industrial automation partner recognized for
                    engineering reliability, precision CNC solutions, and
                    responsive technical service.
                  </p>
                </div>
              </div>
            </article>

            <article
              className="ace-about-highlight reveal-up"
              style={{ '--reveal-delay': '350ms' }}
            >
              <div className="ace-ib7 h-full">
                <div className="ace-ib7__inner">
                  <div className="ace-ib7__icon" aria-hidden="true">
                    <Target />
                  </div>
                  <h3 className="ace-ib7__title">Our Mission</h3>
                  <p className="ace-ib7__desc">
                    To help manufacturing plants improve productivity and machine
                    uptime through well-engineered special purpose machines, CNC
                    retrofitting, PLC integration, and dependable spares support.
                  </p>
                </div>
              </div>
            </article>

            <article
              className="ace-about-highlight reveal-up"
              style={{ '--reveal-delay': '450ms' }}
            >
              <div className="ace-ib7 h-full">
                <div className="ace-ib7__inner">
                  <div className="ace-ib7__icon" aria-hidden="true">
                    <Award />
                  </div>
                  <h3 className="ace-ib7__title">Customer-Focused Execution</h3>
                  <p className="ace-ib7__desc">
                    Deliver cost-effective system upgradation, maintain
                    transparent communication, and build long-term partnerships
                    with industrial clients.
                  </p>
                </div>
              </div>
            </article>
          </div>
        </Container>
      </section>

      {/* Company Background */}
      <section className="ace-company-bg" aria-labelledby="company-background-title">
        <Container size="full" className="ace-company-bg__inner">
          <div
            className="ace-company-bg__image ace-company-bg__image--left ace-company-reveal"
            style={{ '--reveal-delay': '0ms' }}
          >
            <div className="ace-company-bg__float">
              <img
                src={cncLatheLeft}
                alt="CNC lathe machine in an industrial machine shop"
                loading="lazy"
              />
            </div>
          </div>

          <div className="ace-company-bg__content">
            <p
              className="ace-company-bg__eyebrow ace-company-reveal"
              style={{ '--reveal-delay': '80ms' }}
            >
              Company Background
            </p>
            <h2
              id="company-background-title"
              className="ace-company-bg__title ace-company-reveal"
              style={{ '--reveal-delay': '140ms' }}
              aria-label={COMPANY_HEADLINE}
            >
              <span aria-hidden="true">
                {renderHeadingWords(COMPANY_HEADLINE)}
              </span>
            </h2>
            <div
              className="ace-company-bg__copy ace-company-reveal"
              style={{ '--reveal-delay': '220ms' }}
            >
              <p>
                <strong>ACE ASSOCIATES</strong> was established in{' '}
                {COMPANY_INFO.established} and operates from G72/G73, M.I.D.C.,
                Gokulshirgaon, Kolhapur. We work in Industrial Automation &amp;
                CNC Engineering.
              </p>
              <p>
                Our work includes Special Purpose CNC Machines, CNC Retrofitting
                and Machine Reconditioning, PLC Installations and Automation
                Software.
              </p>
              <p>
                We also supply Mechanical and Electrical Automation Spares. The
                company is led by Proprietor {COMPANY_INFO.proprietor}.
              </p>
            </div>
          </div>

          <div
            className="ace-company-bg__image ace-company-bg__image--right ace-company-reveal"
            style={{ '--reveal-delay': '0ms' }}
          >
            <div className="ace-company-bg__float">
              <img
                src={automationPanelRight}
                alt="Industrial automation control panel with digital displays"
                loading="lazy"
              />
            </div>
          </div>
        </Container>
      </section>

      {/* Engineering Team & Infrastructure */}
      <section className="ace-team-section">
        <Container>
          <div className="ace-team-grid">
            <article className="ace-team-card">
              <div className="ace-team-card__head">
                <span className="ace-team-card__icon" aria-hidden="true">
                  <Users />
                </span>
                <h3 className="ace-team-card__title">Engineering Team</h3>
              </div>
              <div className="ace-team-card__body">
                <p className="ace-team-card__desc">
                  Our multidisciplinary engineering capability spans mechanical
                  reconditioning, electrical control panel assembly, CNC
                  retrofitting, and PLC/HMI software development—supporting clients
                  from requirement analysis to shop-floor commissioning.
                </p>
              </div>
            </article>

            <article className="ace-team-card">
              <div className="ace-team-card__head">
                <span className="ace-team-card__icon" aria-hidden="true">
                  <Building2 />
                </span>
                <h3 className="ace-team-card__title">Infrastructure</h3>
              </div>
              <div className="ace-team-card__body">
                <p className="ace-team-card__desc">
                  Located at {COMPANY_INFO.address}, our workshop and engineering
                  setup supports machine assembly, electrical panel fabrication,
                  testing, and spares stocking for industrial automation projects.
                </p>
              </div>
            </article>
          </div>
        </Container>
      </section>

      <CtaBanner variant="light" />
    </>
  );
}

export default AboutUs;
