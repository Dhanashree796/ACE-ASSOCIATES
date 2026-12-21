import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Mail, MapPin, Menu, PhoneCall } from 'lucide-react';
import {
  COMPANY_INFO,
  ENQUIRY_CTA,
  PRIMARY_NAV_ITEMS,
} from '../../data/companyInfo';
import { BrandLogo, Button, Container } from '../common';
import MobileNavigation from './MobileNavigation';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setOpenDropdown(null);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleDropdownKeyDown = (event) => {
    if (event.key === 'Escape') {
      setOpenDropdown(null);
    }
  };

  const handleDropdownBlur = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setOpenDropdown(null);
    }
  };

  const canHover = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover)').matches;

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full border-b bg-white/95 backdrop-blur-sm transition-shadow duration-200 ${
          isScrolled
            ? 'border-charcoal-200 shadow-[var(--shadow-header)]'
            : 'border-charcoal-200/80'
        }`}
      >
        <div className="bg-brand-600 text-white">
          <Container className="flex min-h-9 items-center justify-between gap-4 py-2 text-xs font-medium">
            <a
              href={`mailto:${COMPANY_INFO.email}`}
              className="hidden items-center gap-2 transition-colors hover:text-white/80 sm:flex"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>{COMPANY_INFO.email}</span>
            </a>
            <div className="flex w-full items-center justify-between gap-4 sm:w-auto sm:justify-end">
              <a
                href={`tel:${COMPANY_INFO.phones[0]}`}
                className="inline-flex items-center gap-2 whitespace-nowrap transition-colors hover:text-white/80"
              >
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                <span>{COMPANY_INFO.phones[0]}</span>
              </a>
              <span className="hidden items-center gap-2 whitespace-nowrap md:inline-flex">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                <span>Kolhapur, Maharashtra</span>
              </span>
            </div>
          </Container>
        </div>
        <Container className="flex h-16 items-center justify-between gap-4 lg:h-20">
          <Link
            to="/"
            className="shrink-0 rounded-md py-1"
            aria-label="ACE ASSOCIATES Home"
          >
            <BrandLogo />
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary"
            className="hidden xl:flex xl:items-center xl:gap-1"
          >
            <ul className="flex items-center gap-0.5">
              {PRIMARY_NAV_ITEMS.map((item) => {
                const hasChildren = Boolean(item.children?.length);
                const isDropdownOpen = openDropdown === item.label;
                const dropdownId = `nav-dropdown-${item.label
                  .toLowerCase()
                  .replace(/\s+/g, '-')}`;

                if (hasChildren) {
                  return (
                    <li
                      key={item.path}
                      className="relative"
                      onPointerEnter={(e) => {
                        if (e.pointerType !== 'touch' && canHover()) {
                          setOpenDropdown(item.label);
                        }
                      }}
                      onPointerLeave={(e) => {
                        if (e.pointerType !== 'touch' && canHover()) {
                          setOpenDropdown(null);
                        }
                      }}
                      onBlur={handleDropdownBlur}
                      onKeyDown={handleDropdownKeyDown}
                    >
                      <div className="flex items-center">
                        <NavLink
                          to={item.path}
                          className={({ isActive }) =>
                            `relative inline-flex items-center px-2.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                              isActive
                                ? 'font-semibold text-brand-700 after:absolute after:inset-x-2.5 after:bottom-0 after:h-0.5 after:bg-brand-600'
                                : 'text-charcoal-700 hover:text-brand-600'
                            }`
                          }
                        >
                          {item.label}
                        </NavLink>
                        <button
                          type="button"
                          aria-expanded={isDropdownOpen}
                          aria-controls={dropdownId}
                          aria-label={`${item.label} submenu`}
                          onClick={() =>
                            setOpenDropdown(isDropdownOpen ? null : item.label)
                          }
                          className="inline-flex h-8 w-6 items-center justify-center rounded text-charcoal-500 hover:text-brand-600"
                        >
                          <ChevronDown
                            className={`h-3.5 w-3.5 transition-transform duration-150 ${
                              isDropdownOpen ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      {isDropdownOpen && (
                        <ul
                          id={dropdownId}
                          className="absolute left-0 top-full z-50 min-w-48 rounded-lg border border-charcoal-200 bg-white p-1.5 shadow-[var(--shadow-elevated)]"
                        >
                          {item.children.map((child) => (
                            <li key={child.path}>
                              <NavLink
                                to={child.path}
                                className={({ isActive }) =>
                                  `block rounded-md px-3 py-2 text-sm transition-colors ${
                                    isActive
                                      ? 'bg-brand-50 font-semibold text-brand-700'
                                      : 'text-charcoal-700 hover:bg-charcoal-50 hover:text-brand-600'
                                  }`
                                }
                              >
                                {child.label}
                              </NavLink>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                }

                return (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      end={item.path === '/'}
                      className={({ isActive }) =>
                        `relative inline-flex items-center px-2.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                          isActive
                            ? 'font-semibold text-brand-700 after:absolute after:inset-x-2.5 after:bottom-0 after:h-0.5 after:bg-brand-600'
                            : 'text-charcoal-700 hover:text-brand-600'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <Button to={ENQUIRY_CTA.path} size="sm">
                {ENQUIRY_CTA.label}
              </Button>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-md border border-charcoal-200 text-charcoal-800 hover:bg-charcoal-50 xl:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </Container>
      </header>

      <MobileNavigation
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
    </>
  );
}

export default Navbar;
