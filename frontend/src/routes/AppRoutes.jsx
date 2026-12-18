import { Routes, Route } from 'react-router-dom';
import { PageLayout } from '../components/layout';
import AdminLayout from '../components/layout/AdminLayout';
import ProtectedRoute from './ProtectedRoute';
import Home from '../pages/Home';
import AboutUs from '../pages/AboutUs';
import CompanyProfile from '../pages/CompanyProfile';
import Services from '../pages/Services';
import Products from '../pages/Products';
import Gallery from '../pages/Gallery';
import Clients from '../pages/Clients';
import Careers from '../pages/Careers';
import ContactUs from '../pages/ContactUs';
import Enquiry from '../pages/Enquiry';
import AdminLogin from '../pages/admin/AdminLogin';
import AdminDashboard from '../pages/admin/AdminDashboard';
import PlaceholderPage from '../pages/PlaceholderPage';

function AppRoutes() {
  return (
    <Routes>
      {/* Public Website */}
      <Route element={<PageLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/company-profile" element={<CompanyProfile />} />
        <Route path="/services" element={<Services />} />
        <Route path="/products" element={<Products />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/clients" element={<Clients />} />
        <Route path="/careers" element={<Careers />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/enquiry" element={<Enquiry />} />
        <Route
          path="*"
          element={<PlaceholderPage title="Page Not Found" />}
        />
      </Route>

      {/* Admin Authentication & Protected Portal */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default AppRoutes;
