import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Mail, Phone, X } from 'lucide-react';
import {
  COMPANY_INFO,
  ENQUIRY_CTA,
  PRIMARY_NAV_ITEMS,
} from '../../data/companyInfo';
import { BrandLogo, Button } from '../common';

export function MobileNavigation({ isOpen, onClose }) {
  const dialogRef = useRef(null);
  const { pathname } = useLocation();
  const [expandedItem, setExpandedItem] = useState(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      onClose();
    }
    setExpandedItem(null);
    // Close drawer automatically on route change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const handleBackdropClick = (event) => {
    if (event.target === dialogRef.current) {
      onClose();
    }
  };

  const handleCancel = (event) => {
    event.preventDefault();
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      id="mobile-navigation-drawer"
      aria-label="Mobile navigation"
      onClick={handleBackdropClick}
      onCancel={handleCancel}
      className="mobile-nav-dialog fixed inset-0 m-0 h-dvh max-h-dvh w-full max-w-full bg-transparent p-0"
    >
      <div className="ml-auto flex h-full w-full max-w-xs flex-col bg-white shadow-2xl sm:max-w-sm">
        <div className="flex items-center justify-between border-b border-charcoal-200 px-5 py-4">
          <BrandLogo variant="dark" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            autoFocus
            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-md text-charcoal-700 hover:bg-charcoal-100 hover:text-charcoal-950"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-4 py-4">
          <ul className="space-y-1">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const hasChildren = Boolean(item.children?.length);
              const isExpanded = expandedItem === item.label;
              const subId = `mobile-sub-${item.label.toLowerCase().replace(/\s+/g, '-')}`;

              if (hasChildren) {
                return (
                  <li key={item.path} className="rounded-md">
                    <div className="flex items-center justify-between gap-1">
                      <NavLink
                        to={item.path}
                        className={({ isActive }) =>
                          `flex-1 rounded-md px-3 py-2.5 text-sm font-semibold transition-colors ${
                            isActive
                              ? 'bg-brand-50 text-brand-700 border-l-4 border-brand-600'
                              : 'text-charcoal-800 hover:bg-charcoal-50'
                          }`
                        }
                      >
                        {item.label}
                      </NavLink>
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={subId}
                        aria-label={`Toggle ${item.label} submenu`}
                        onClick={() =>
                          setExpandedItem(isExpanded ? null : item.label)
                        }
                        className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-md text-charcoal-600 hover:bg-charcoal-100"
                      >
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-150 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                    <ul
                      id={subId}
                      hidden={!isExpanded}
                      className="mt-1 space-y-1 border-l border-charcoal-200 pl-4 ml-3"
                    >
                      {item.children.map((child) => (
                        <li key={child.path}>
                          <NavLink
                            to={child.path}
                            className={({ isActive }) =>
                              `block rounded-md px-3 py-2 text-sm font-medium ${
                                isActive
                                  ? 'text-brand-700 bg-brand-50/70'
                                  : 'text-charcoal-600 hover:bg-charcoal-50 hover:text-charcoal-950'
                              }`
                            }
                          >
                            {child.label}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              }

              return (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    end={item.path === '/'}
                    className={({ isActive }) =>
                      `block rounded-md px-3 py-2.5 text-sm font-semibold transition-colors ${
                        isActive
                          ? 'bg-brand-50 text-brand-700 border-l-4 border-brand-600'
                          : 'text-charcoal-800 hover:bg-charcoal-50'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 border-t border-charcoal-200 pt-5">
            <Button to={ENQUIRY_CTA.path} className="w-full justify-center">
              {ENQUIRY_CTA.label}
            </Button>
          </div>
        </nav>

        <div className="border-t border-charcoal-200 bg-charcoal-50 px-5 py-4 text-xs text-charcoal-600 space-y-2">
          <a
            href={`tel:${COMPANY_INFO.phones[0]}`}
            className="flex items-center gap-2 hover:text-brand-700"
          >
            <Phone className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
            <span>{COMPANY_INFO.phones.join(' / ')}</span>
          </a>
          <a
            href={`mailto:${COMPANY_INFO.email}`}
            className="flex items-center gap-2 hover:text-brand-700 break-all"
          >
            <Mail className="h-3.5 w-3.5 text-brand-600 shrink-0" aria-hidden="true" />
            <span>{COMPANY_INFO.email}</span>
          </a>
        </div>
      </div>
    </dialog>
  );
}

export default MobileNavigation;
