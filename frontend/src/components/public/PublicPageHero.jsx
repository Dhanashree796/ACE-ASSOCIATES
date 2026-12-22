import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import Container from '../common/Container';
import heroBg from '../../assets/hero/hero-bg.png';

export function PublicPageHero({
  eyebrow,
  title,
  subtitle,
  breadcrumbLabel,
  backgroundImage = heroBg,
}) {
  return (
    <section className="ace-pub-hero">
      <div
        className="ace-pub-hero__bg"
        style={{ backgroundImage: `url(${backgroundImage})` }}
        aria-hidden="true"
      />
      <div className="ace-pub-hero__shade" aria-hidden="true" />
      <div className="ace-pub-hero__grid" aria-hidden="true" />

      <Container className="ace-pub-hero__inner">
        <nav
          aria-label="Breadcrumb"
          className="ace-pub-hero__crumb ace-pub-anim-up"
          style={{ '--ace-delay': '60ms' }}
        >
          <Link to="/">Home</Link>
          <ChevronRight aria-hidden="true" />
          <span aria-current="page">{breadcrumbLabel}</span>
        </nav>

        {eyebrow && (
          <p
            className="ace-pub-hero__eyebrow ace-pub-anim-up"
            style={{ '--ace-delay': '140ms' }}
          >
            {eyebrow}
          </p>
        )}

        <h1
          className="ace-pub-hero__title ace-pub-anim-up"
          style={{ '--ace-delay': '220ms' }}
        >
          {title}
        </h1>

        {subtitle && (
          <p
            className="ace-pub-hero__subtitle ace-pub-anim-up"
            style={{ '--ace-delay': '320ms' }}
          >
            {subtitle}
          </p>
        )}
      </Container>

      <div className="ace-pub-hero__bar" aria-hidden="true" />
    </section>
  );
}

export default PublicPageHero;
