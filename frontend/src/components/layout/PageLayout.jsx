import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

export function PageLayout({ children }) {
  return (
    <div className="flex min-h-dvh flex-col bg-white text-charcoal-900">
      <a
        href="#main-content"
        className="visually-hidden fixed left-4 top-4 z-50 rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-lg"
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {children || <Outlet />}
      </main>

      <Footer />
    </div>
  );
}

export default PageLayout;
