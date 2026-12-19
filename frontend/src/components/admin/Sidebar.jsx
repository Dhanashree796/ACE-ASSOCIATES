import { ChevronDown } from 'lucide-react';

export function Sidebar({
  navLinks,
  onItemClick,
  collapsed = false,
}) {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-charcoal-800 flex-shrink-0 lg:flex flex-col">
        <div className="flex h-full flex-col bg-charcoal-950 text-charcoal-200">
          <div className="flex h-16 items-center justify-between border-b border-charcoal-800 px-5">
            <span className="font-bold text-xl tracking-tight text-white">ACE</span>
          </div>

          <nav aria-label="Admin navigation" className="flex-1 space-y-1 px-3 py-5">
            {navLinks.map(({ label, path, icon: Icon }) => (
              <button
                key={path}
                type="button"
                onClick={() => onItemClick && onItemClick(path)}
                className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition-colors text-charcoal-300 hover:bg-charcoal-900 hover:text-white`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {collapsed ? null : <span>{label}</span>}
              </button>
            ))}
          </nav>

          <div className="border-t border-charcoal-800 p-4 space-y-2">
            <button
              type="button"
              onClick={() => onItemClick && onItemClick('/logout')}
              className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-xs font-semibold text-red-400 hover:bg-charcoal-900 hover:text-red-300 cursor-pointer"
            >
              <span className="h-4 w-4 shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </span>
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      <button
        type="button"
        onClick={() => onItemClick && onItemClick('/mobile-toggle')}
        aria-label="Open admin sidebar"
        className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-md border border-charcoal-200 text-charcoal-700 hover:bg-charcoal-50 lg:hidden"
      >
        <span className="h-4 w-4 shrink-0">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </span>
      </button>
    </>
  );
}

export default Sidebar;
