import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ExternalLink, LayoutDashboard, LogOut, Menu, X, BriefcaseBusiness } from 'lucide-react';
import { Badge, BrandLogo } from '../common';
import { ErrorBoundary } from '../admin/ErrorBoundary';
import { useAuth } from '../../hooks/useAuth';

const ADMIN_NAV_LINKS = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { label: 'Enquiries', path: '/admin/enquiries', icon: LayoutDashboard },
  { label: 'Contact Messages', path: '/admin/contact', icon: LayoutDashboard },
  { label: 'Careers & Applications', path: '/admin/careers', icon: LayoutDashboard },
  { label: 'Products', path: '/admin/products', icon: LayoutDashboard },
  { label: 'Services', path: '/admin/services', icon: LayoutDashboard },
  { label: 'Gallery', path: '/admin/gallery', icon: LayoutDashboard },
  { label: 'Clients', path: '/admin/clients', icon: LayoutDashboard },
  { label: 'Company Profile', path: '/admin/company-profile', icon: LayoutDashboard },
  { label: 'Admin Settings', path: '/admin/settings', icon: LayoutDashboard },
];

const ICON_MAP = {
  Dashboard: LayoutDashboard,
  Enquiries: LayoutDashboard,
  'Contact Messages': LayoutDashboard,
  'Careers & Applications': BriefcaseBusiness,
  Products: LayoutDashboard,
  Services: LayoutDashboard,
  Gallery: LayoutDashboard,
  Clients: LayoutDashboard,
  'Company Profile': LayoutDashboard,
  'Admin Settings': LayoutDashboard,
};

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-charcoal-950 text-charcoal-300">
      {/* Header */}
      <div className="flex h-16 items-center justify-between border-b border-charcoal-800 px-5 shrink-0">
        <Link to="/admin" className="rounded-md">
          <BrandLogo variant="light" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close admin sidebar"
          className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-md text-charcoal-400 hover:bg-charcoal-900 lg:hidden"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Navigation */}
      <nav aria-label="Admin" className="flex-1 overflow-y-auto space-y-1 px-3 py-5">
        {ADMIN_NAV_LINKS.map(({ label, path }) => {
          const Icon = ICON_MAP[label] || LayoutDashboard;
          return (
            <NavLink
              key={path}
              to={path}
              end={path === '/admin'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-orange-500/10 text-white border border-orange-500/20'
                    : 'text-charcoal-400 hover:bg-charcoal-900 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          )
        })}
      </nav>

      {/* Profile & Logout */}
      <div className="border-t border-charcoal-800 p-5 shrink-0">
        <Link
          to="/"
          className="flex items-center justify-between rounded-md px-3 py-2 text-xs font-medium text-charcoal-400 hover:bg-charcoal-900 hover:text-white transition-colors"
        >
          <span>View Public Website</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-3 flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-[100vh] bg-charcoal-50 text-charcoal-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-charcoal-200 bg-charcoal-950 lg:block lg:fixed lg:top-0 lg:left-0 lg:z-40 lg:h-[100vh]">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-charcoal-950/80 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-xs shrink-0 bg-charcoal-950 border-r border-charcoal-800">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="min-h-[100vh] flex flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-charcoal-200 bg-white px-4 sm:px-6 shadow-header">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin sidebar"
              className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-md border border-charcoal-200 text-charcoal-600 hover:bg-charcoal-50 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2">
              <span className="h-5 w-5 rounded-md bg-brand-600 text-white flex items-center justify-center text-xs font-bold">
                A
              </span>
              <span className="text-sm font-bold text-charcoal-950">
                Admin Portal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-bold text-charcoal-950">
                {user?.name}
              </p>
              <p className="text-[11px] text-charcoal-500">{user?.email}</p>
            </div>
            <Badge variant="orange" className="uppercase">
              {user?.role || 'admin'}
            </Badge>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-charcoal-200 px-3 py-1.5 text-xs font-semibold text-charcoal-700 hover:border-brand-600 hover:bg-brand-50 hover:text-brand-700 cursor-pointer transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        <main id="admin-main" className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
