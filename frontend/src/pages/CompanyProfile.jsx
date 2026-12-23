import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FileText,
  Factory,
  Layers,
  Mail,
  MapPin,
  Phone,
  Quote,
  RefreshCw,
  Settings,
  Target,
  Users,
  Wrench,
} from 'lucide-react';
import { Container, CtaBanner, IndustrialImage } from '../components/common';
import {
  PublicButton,
  PublicPageHero,
  PublicSectionHeading,
  Reveal,
} from '../components/public';
import usePublicResource from '../hooks/usePublicResource';
import { fetchPublicCompanyProfile } from '../services/publicApi';
import cncLatheLeft from '../assets/about/cnc-lathe-left.jpg';
import automationPanelRight from '../assets/about/automation-panel-right.jpg';

const FALLBACK_PHONE = '+91 9890259717';
const FALLBACK_EMAIL = 'aceassociates2007@rediffmail.com';
const FALLBACK_ADDRESS =
  'C/O Paramount Micronix, G72/G73 M.I.D.C., Gokulshirgaon, Kolhapur, Maharashtra – 416234, India.';

const ACTIVITIES = [
  {
    icon: Factory,
    title: 'Special-Purpose CNC Machines',
    body:
      'Development of special-purpose machines equipped with CNC systems to meet specific industrial and manufacturing requirements.',
  },
  {
    icon: Settings,
    title: 'CNC Retrofitting',
    body:
      'Retrofitting conventional lathes, milling machines and grinding machines with mechanical alterations and advanced CNC controllers.',
  },
  {
    icon: Layers,
    title: 'Reconditioning & Upgradation',
    body:
      'Reconditioning and upgrading NC/CNC machine tools including lathes, milling machines, grinding machines, boring machines and machining centres.',
  },
  {
    icon: Target,
    title: 'PLC Installations',
    body:
      'Installation of Programmable Logic Controllers (PLC) for industrial automation requirements.',
  },
  {
    icon: CheckCircle2,
    title: 'Software Development',
    body:
      'Development of software solutions related to automation requirements.',
  },
  {
    icon: Users,
    title: 'Automation Spares – Sales & Service',
    body:
      'Sales and service of mechanical and electrical spares required for automation systems.',
  },
];

const TEAM = [
  {
    icon: Users,
    kicker: 'Engineering Team',
    value: '3 Engineers',
    body:
      'Technical design, CNC programming and automation system integration.',
  },
  {
    icon: Wrench,
    kicker: 'Technical Staff',
    value: '5 Technicians',
    body:
      'Machine reconditioning, retrofitting and workshop operations.',
  },
  {
    icon: MapPin,
    kicker: 'Location',
    value: 'Gokulshirgaon MIDC',
    body: 'Kolhapur, Maharashtra – 416234, India.',
  },
];

const FALLBACK_OVERVIEW =
  'With experience in factory automation since 2005, ACE ASSOCIATES focuses on machine tool automation, CNC machine retrofitting, reconditioning and system upgradation, delivering reliable and economical automation solutions.';

const FALLBACK_HISTORY =
  'ACE ASSOCIATES was established in 2005–06 as a proprietary organization. Since 2005, the company has been involved in factory automation, with a focus on machine tools and CNC-related solutions.';

const FALLBACK_VISION =
  'To lead in factory and process automation by offering outstanding services to customers in terms of quality, innovation and delivery, consistently satisfying them with the most economical and reliable solutions.';

const cleanPhoneHref = (phone) => `tel:${String(phone || FALLBACK_PHONE).replace(/[^\d+]/g, '')}`;

function CompanyProfileSkeleton() {
  return (
    <section className="bg-white py-20 sm:py-24" aria-busy="true" aria-label="Loading company profile">
      <Container>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <div className="ace-pub-skeleton h-[360px] w-full sm:h-[460px] lg:h-[540px]" />
          </div>
          <div className="space-y-5 lg:col-span-6">
            <div className="ace-pub-skeleton h-4 w-36" />
            <div className="ace-pub-skeleton h-11 w-3/4" />
            <div className="ace-pub-skeleton h-5 w-1/2" />
            <div className="space-y-3 pt-2">
              <div className="ace-pub-skeleton h-4 w-full" />
              <div className="ace-pub-skeleton h-4 w-full" />
              <div className="ace-pub-skeleton h-4 w-5/6" />
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="ace-pub-skeleton h-20 w-full" />
              <div className="ace-pub-skeleton h-20 w-full" />
            </div>
            <div className="flex gap-3 pt-2">
              <div className="ace-pub-skeleton h-[52px] w-48" />
              <div className="ace-pub-skeleton h-[52px] w-48" />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

function ProfileStateCard({ title, message, onRetry, retryLabel = 'Try Again' }) {
  return (
    <section className="bg-white py-20 sm:py-24">
      <Container>
        <div className="mx-auto max-w-xl border border-[#1e2023]/10 bg-[#fffaf5] p-8 text-center sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center border border-[#fd5f04]/25 bg-[#fff3ed] text-[#fd5f04]">
            <Building2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-6 text-xl font-bold text-[#1e2023] sm:text-2xl">{title}</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#555555]">{message}</p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {onRetry && (
              <PublicButton
                variant="primary"
                icon={RefreshCw}
                iconPosition="left"
                onClick={onRetry}
              >
                {retryLabel}
              </PublicButton>
            )}
            <PublicButton to="/contact" variant="outline" icon={ArrowRight}>
              Contact Us
            </PublicButton>
          </div>
        </div>
      </Container>
    </section>
  );
}

export function CompanyProfile() {
  const { data: profile, loading, error, reload } = usePublicResource(
    fetchPublicCompanyProfile
  );

  const name = profile?.name || 'ACE ASSOCIATES';
  const tagline = profile?.tagline || 'Industrial Automation Solution';
  const established = profile?.established || '2005–06';
  const proprietor = profile?.proprietor || 'Mr. Rajiv S. Ghugare';
  const email = profile?.email || FALLBACK_EMAIL;
  const address = profile?.address || FALLBACK_ADDRESS;
  const phones =
    Array.isArray(profile?.phones) && profile.phones.length > 0
      ? profile.phones
      : [FALLBACK_PHONE];
  const values = Array.isArray(profile?.values) ? profile.values : [];
  const profilePdfUrl = profile?.profilePdf?.url || null;
  const historyText = profile?.history || FALLBACK_HISTORY;
  const overviewText = profile?.overview || FALLBACK_OVERVIEW;
  const visionText = profile?.vision || FALLBACK_VISION;
  const missionText = profile?.mission || '';
  const servicesOverview = profile?.servicesOverview || '';
  const establishedYear = String(established).match(/\d{4}/)?.[0] || '2005';

  return (
    <div className="ace-pub">
      <PublicPageHero
        eyebrow="Corporate Overview"
        title="Company Profile"
        subtitle={`Comprehensive profile of ${name} — ${tagline}.`}
        breadcrumbLabel="Company Profile"
      />

      {loading ? (
        <CompanyProfileSkeleton />
      ) : error ? (
        <ProfileStateCard
          title="Unable to load the company profile"
          message={
            error ||
            'The company profile could not be loaded right now. Please try again in a moment.'
          }
          onRetry={reload}
        />
      ) : !profile ? (
        <ProfileStateCard
          title="Company profile is not available yet"
          message="The company profile has not been published. Please contact us directly for company information."
          onRetry={reload}
        />
      ) : (
        <>
          {/* Introduction */}
          <section className="relative overflow-hidden bg-white py-20 sm:py-24 lg:py-28">
            <div
              className="pointer-events-none absolute -right-32 top-24 h-96 w-96 rounded-full bg-[#fd5f04]/5 blur-3xl"
              aria-hidden="true"
            />
            <Container className="relative">
              <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-16">
                <Reveal variant="left" className="lg:col-span-6">
                  <div className="relative">
                    <div
                      className="absolute -left-4 -top-4 hidden h-32 w-32 border-l-4 border-t-4 border-[#fd5f04] sm:block"
                      aria-hidden="true"
                    />
                    <div className="relative overflow-hidden border border-[#1e2023]/10 bg-[#f1f3f5] shadow-[0_24px_60px_rgba(10,17,25,0.14)]">
                      <IndustrialImage
                        src={cncLatheLeft}
                        alt={`${name} CNC machining facility`}
                        loading="eager"
                        className="h-[360px] w-full object-cover transition-transform duration-700 hover:scale-[1.03] sm:h-[460px] lg:h-[540px]"
                      />
                      <div className="ace-pub-card__shine" aria-hidden="true" />
                    </div>

                    <div className="absolute left-4 top-4 bg-[#fd5f04] px-4 py-3 text-white shadow-lg sm:left-6 sm:top-6">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/80">
                        Since
                      </p>
                      <p className="ace-pub-display mt-0.5 text-2xl font-bold leading-none">
                        {established}
                      </p>
                    </div>

                    <div className="absolute -bottom-8 right-4 hidden w-48 overflow-hidden border-4 border-white bg-[#0a1119] shadow-xl sm:block lg:w-60">
                      <IndustrialImage
                        src={automationPanelRight}
                        alt="Industrial automation control panel"
                        className="h-36 w-full object-cover opacity-90 lg:h-44"
                      />
                    </div>
                  </div>
                </Reveal>

                <Reveal variant="right" delay={120} className="lg:col-span-6">
                  <p className="ace-pub-eyebrow">Who We Are</p>
                  <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-[2.75rem]">
                    {name}
                  </h2>
                  <p className="mt-3 text-base font-semibold text-[#fd5f04] sm:text-lg">
                    {tagline}
                  </p>
                  <p className="mt-6 text-base leading-8 text-[#555555]">
                    {overviewText}
                  </p>

                  <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="border border-[#1e2023]/10 bg-[#fffaf5] p-5">
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#fd5f04]">
                        Established
                      </p>
                      <p className="ace-pub-display mt-2 text-lg font-bold text-[#1e2023]">
                        {established}
                      </p>
                    </div>
                    <div className="border border-[#1e2023]/10 bg-[#fffaf5] p-5">
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#fd5f04]">
                        Proprietor
                      </p>
                      <p className="mt-2 text-[15px] font-semibold leading-snug text-[#1e2023]">
                        {proprietor}
                      </p>
                    </div>
                    <div className="border border-[#1e2023]/10 bg-[#fffaf5] p-5 sm:col-span-2">
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#fd5f04]">
                        Location
                      </p>
                      <p className="mt-2 flex items-start gap-2 text-[15px] font-semibold leading-snug text-[#1e2023]">
                        <MapPin
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#fd5f04]"
                          aria-hidden="true"
                        />
                        Gokulshirgaon MIDC, Kolhapur, Maharashtra
                      </p>
                    </div>
                  </div>

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    <PublicButton to="/contact" variant="primary" icon={ArrowRight}>
                      Connect With Us
                    </PublicButton>
                    {profilePdfUrl && (
                      <PublicButton
                        href={profilePdfUrl}
                        download={profile.profilePdf?.originalName || 'company-profile.pdf'}
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="outline"
                        icon={FileText}
                        iconPosition="left"
                      >
                        Download Profile PDF
                      </PublicButton>
                    )}
                  </div>
                </Reveal>
              </div>
            </Container>
          </section>

          {/* Stats band */}
          <section className="relative overflow-hidden bg-[#0a1119] py-12 sm:py-14">
            <div className="ace-pub-hero__grid" aria-hidden="true" />
            <Container className="relative z-10">
              <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
                {[
                  { value: established, label: 'Established' },
                  { value: '3', label: 'Engineers' },
                  { value: '5', label: 'Technicians' },
                  { value: 'MIDC', label: 'Gokulshirgaon, Kolhapur' },
                ].map((stat, index) => (
                  <Reveal
                    key={stat.label}
                    delay={index * 80}
                    className="border-l-2 border-[#fd5f04]/70 pl-4 sm:pl-5"
                  >
                    <p className="ace-pub-display text-2xl font-bold leading-none text-white sm:text-3xl">
                      {stat.value}
                    </p>
                    <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/55 sm:text-xs">
                      {stat.label}
                    </p>
                  </Reveal>
                ))}
              </div>
            </Container>
          </section>

          {/* History */}
          <section className="relative overflow-hidden bg-[#fff3ed] py-20 sm:py-24">
            <div
              className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 select-none text-[9rem] font-extrabold leading-none text-[#fd5f04]/[0.06] sm:text-[15rem]"
              aria-hidden="true"
            >
              {establishedYear}
            </div>
            <Container className="relative">
              {/* Center-aligned section heading */}
              <Reveal variant="fade" className="mx-auto max-w-3xl text-center mb-16 sm:mb-20">
                <p className="ace-pub-eyebrow justify-center">OUR HISTORY</p>
                <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-[#1e2023] sm:text-4xl">
                  Established in <span className="text-[#fd5f04]">{established}</span>
                </h2>
                <p className="mt-6 text-base leading-8 text-[#555555] mx-auto max-w-xl sm:text-lg">
                  A proprietary organisation built on factory automation experience since 2005.
                </p>
              </Reveal>

              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
                {/* Feature card */}
                <Reveal variant="up" className="lg:col-span-5">
                  <article className="ace-pub-card h-full p-7 sm:p-9">
                    <div className="border-l-4 border-[#fd5f04] pl-6 mb-6">
                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#fd5f04]">
                        Established
                      </p>
                      <h3 className="mt-1 text-4xl font-bold leading-none text-[#1e2023] sm:text-5xl">
                        {establishedYear}
                      </h3>
                    </div>
                    <p className="text-base leading-8 text-[#555555]">{historyText}</p>
                    {servicesOverview && (
                      <p className="mt-6 border-t border-[#1e2023]/10 pt-6 text-base leading-8 text-[#555555]">
                        {servicesOverview}
                      </p>
                    )}
                  </article>
                </Reveal>

                {/* Activity cards */}
                <Reveal variant="up" className="lg:col-span-7">
                  <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {ACTIVITIES.map((activity, index) => {
                      const Icon = activity.icon;
                      return (
                        <Reveal key={activity.title} delay={index * 90}>
                          <article className="ace-pub-card ace-pub-activity h-full p-7 sm:p-8">
                            <div className="flex items-start justify-between gap-4">
                              <div className="ace-pub-activity__icon flex h-14 w-14 shrink-0 items-center justify-center border border-[#fd5f04]/20 bg-[#fff3ed] text-[#fd5f04]">
                                <Icon className="h-6 w-6" aria-hidden="true" />
                              </div>
                              <span className="ace-pub-display text-3xl font-bold leading-none text-[#1e2023]/10">
                                {String(index + 1).padStart(2, '0')}
                              </span>
                            </div>
                            <h3 className="mt-6 text-lg font-bold leading-snug text-[#1e2023]">
                              {activity.title}
                            </h3>
                            <p className="mt-3 text-[15px] leading-relaxed text-[#555555]">
                              {activity.body}
                            </p>
                          </article>
                        </Reveal>
                      );
                    })}
                  </div>
                </Reveal>
              </div>
            </Container>
          </section>

          {/* Business Activities */}
          <section className="bg-white py-20 sm:py-24">
            <Container>
              <PublicSectionHeading
                eyebrow="Business Activities"
                title="Industrial Automation & Machine Tool Solutions"
                subtitle="ACE ASSOCIATES undertakes a focused range of automation and machine tool engineering services."
              />

              <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {ACTIVITIES.map((activity, index) => {
                  const Icon = activity.icon;
                  return (
                    <Reveal key={activity.title} delay={index * 80}>
                      <article className="ace-pub-card ace-pub-activity h-full p-7 sm:p-8">
                        <div className="flex items-start justify-between gap-4">
                          <div className="ace-pub-activity__icon flex h-14 w-14 shrink-0 items-center justify-center border border-[#fd5f04]/20 bg-[#fff3ed] text-[#fd5f04]">
                            <Icon className="h-6 w-6" aria-hidden="true" />
                          </div>
                          <span className="ace-pub-display text-3xl font-bold leading-none text-[#1e2023]/10">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                        </div>
                        <h3 className="mt-6 text-lg font-bold leading-snug text-[#1e2023]">
                          {activity.title}
                        </h3>
                        <p className="mt-3 text-[15px] leading-relaxed text-[#555555]">
                          {activity.body}
                        </p>
                      </article>
                    </Reveal>
                  );
                })}
              </div>
            </Container>
          </section>

          {/* Infrastructure & Team */}
          <section className="relative overflow-hidden bg-[#0a1119] py-20 sm:py-24">
            <div className="ace-pub-hero__grid" aria-hidden="true" />
            <div
              className="pointer-events-none absolute -left-40 bottom-0 h-96 w-96 rounded-full bg-[#fd5f04]/10 blur-3xl"
              aria-hidden="true"
            />
            <Container className="relative z-10">
              <PublicSectionHeading
                tone="dark"
                eyebrow="Infrastructure"
                title="Technical Team & Capabilities"
                titleColor="#F5F5F5"
                subtitle="An experienced engineering team supporting machine building, retrofitting, and industrial control integration."
              />

              <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
                {TEAM.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <Reveal key={item.kicker} delay={index * 100}>
                      <article className="ace-pub-dark-card h-full p-7 sm:p-8">
                        <div className="flex h-12 w-12 items-center justify-center border border-[#fd5f04]/30 bg-[#fd5f04]/10 text-[#ff792d]">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.16em] text-white/45">
                          {item.kicker}
                        </p>
                        <h3 className="mt-2 text-xl font-bold leading-snug text-white">
                          {item.value}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-white/60">
                          {item.body}
                        </p>
                      </article>
                    </Reveal>
                  );
                })}
              </div>

              {values.length > 0 && (
                <Reveal delay={220} className="mt-10">
                  <div className="border-t border-white/10 pt-8">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#ff792d]">
                      Our Values
                    </p>
                    <ul className="mt-4 flex flex-wrap gap-2.5">
                      {values.map((value, index) => (
                        <li
                          key={`${value}-${index}`}
                          className="inline-flex items-center gap-2 border border-white/15 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold text-white/80"
                        >
                          <CheckCircle2
                            className="h-3.5 w-3.5 shrink-0 text-[#ff792d]"
                            aria-hidden="true"
                          />
                          {value}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              )}
            </Container>
          </section>

          {/* Mission & Vision */}
          <section className="bg-white py-20 sm:py-24">
            <Container>
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
                {missionText && (
                  <Reveal variant="left" className="lg:col-span-5">
                    <div className="flex h-full flex-col border border-[#1e2023]/10 bg-[#fffaf5] p-8 sm:p-10">
                      <div className="flex h-12 w-12 items-center justify-center border border-[#fd5f04]/20 bg-[#fff3ed] text-[#fd5f04]">
                        <Target className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <p className="ace-pub-eyebrow mt-6">Our Mission</p>
                      <h2 className="mt-3 text-2xl font-bold leading-snug sm:text-3xl">
                        Driven by Quality & Reliability
                      </h2>
                      <p className="mt-5 text-base leading-8 text-[#555555]">
                        {missionText}
                      </p>
                    </div>
                  </Reveal>
                )}

                <Reveal
                  variant="right"
                  delay={missionText ? 120 : 0}
                  className={missionText ? 'lg:col-span-7' : 'lg:col-span-12'}
                >
                  <div className="relative flex h-full flex-col justify-center overflow-hidden bg-[#0a1119] p-8 text-white sm:p-10 lg:p-12">
                    <Quote
                      className="pointer-events-none absolute right-6 top-6 h-24 w-24 text-[#fd5f04]/15"
                      aria-hidden="true"
                    />
                    <div
                      className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-[#fd5f04]/10 blur-3xl"
                      aria-hidden="true"
                    />
                    <div className="relative">
                      <p className="ace-pub-eyebrow text-[#ff792d]">Our Goal</p>
                      <h2 className="mt-4 text-2xl font-bold leading-snug text-white sm:text-3xl">
                        Leading in Factory & Process Automation
                      </h2>
                      <p className="mt-6 text-lg italic leading-relaxed text-white/80 sm:text-xl">
                        &ldquo;{visionText}&rdquo;
                      </p>
                    </div>
                  </div>
                </Reveal>
              </div>
            </Container>
          </section>

          {/* Contact Information */}
          <section className="bg-[#fff3ed] py-20 sm:py-24">
            <Container>
              <PublicSectionHeading
                eyebrow="Contact Us"
                title="Get in Touch"
                subtitle="Reach out to our engineering team for automation, retrofitting, reconditioning or spares requirements."
              />

              <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Reveal delay={0}>
                  <article className="ace-pub-card h-full p-7 sm:p-8">
                    <div className="flex h-12 w-12 items-center justify-center border border-[#fd5f04]/20 bg-[#fff3ed] text-[#fd5f04]">
                      <Mail className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-6 text-lg font-bold text-[#1e2023]">Email</h3>
                    <p className="mt-2 break-all text-[15px] leading-relaxed text-[#555555]">
                      {email}
                    </p>
                    <a
                      href={`mailto:${email}`}
                      className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#fd5f04] transition-colors hover:text-[#1e2023]"
                    >
                      Send Email
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </article>
                </Reveal>

                <Reveal delay={100}>
                  <article className="ace-pub-card h-full p-7 sm:p-8">
                    <div className="flex h-12 w-12 items-center justify-center border border-[#fd5f04]/20 bg-[#fff3ed] text-[#fd5f04]">
                      <Phone className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-6 text-lg font-bold text-[#1e2023]">Phone</h3>
                    <div className="mt-2 space-y-1">
                      {phones.map((phone, index) => (
                        <p
                          key={`${phone}-${index}`}
                          className={`leading-relaxed ${
                            index === 0
                              ? 'text-[15px] text-[#555555]'
                              : 'text-sm text-[#555555]/80'
                          }`}
                        >
                          {phone}
                        </p>
                      ))}
                    </div>
                    <a
                      href={cleanPhoneHref(phones[0])}
                      className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#fd5f04] transition-colors hover:text-[#1e2023]"
                    >
                      Call Now
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </article>
                </Reveal>

                <Reveal delay={200}>
                  <article className="ace-pub-card h-full p-7 sm:p-8">
                    <div className="flex h-12 w-12 items-center justify-center border border-[#fd5f04]/20 bg-[#fff3ed] text-[#fd5f04]">
                      <MapPin className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-6 text-lg font-bold text-[#1e2023]">Office Address</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-[#555555]">
                      {address}
                    </p>
                    <div className="mt-6">
                      <PublicButton to="/enquiry" variant="dark" icon={ArrowRight}>
                        Submit an Enquiry
                      </PublicButton>
                    </div>
                  </article>
                </Reveal>
              </div>

              {profilePdfUrl && (
                <Reveal delay={160} className="mt-8">
                  <div className="flex flex-col items-start justify-between gap-6 border border-[#fd5f04]/20 bg-white p-7 sm:flex-row sm:items-center sm:p-8">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#fd5f04]/20 bg-[#fff3ed] text-[#fd5f04]">
                        <FileText className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="inline-flex items-center border border-[#fd5f04]/25 bg-[#fff3ed] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#fd5f04]">
                          Company Profile
                        </p>
                        <h3 className="mt-2 text-lg font-bold text-[#1e2023]">
                          Company Profile PDF
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-[#555555]">
                          Download the official company profile document.
                        </p>
                      </div>
                    </div>
                    <PublicButton
                      href={profilePdfUrl}
                      download={profile.profilePdf?.originalName || 'company-profile.pdf'}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="dark"
                      icon={FileText}
                      iconPosition="left"
                    >
                      Download PDF
                    </PublicButton>
                  </div>
                </Reveal>
              )}
            </Container>
          </section>

          <CtaBanner variant="light" headingColor="#FFFFFF" />
        </>
      )}
    </div>
  );
}

export default CompanyProfile;
