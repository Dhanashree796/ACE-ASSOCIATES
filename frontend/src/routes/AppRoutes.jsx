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
import ProductDetail from '../pages/ProductDetail';
import ServiceDetail from '../pages/ServiceDetail';
import AdminLogin from '../pages/admin/AdminLogin';
import AdminDashboard from '../pages/admin/AdminDashboard';
import Enquiries from '../pages/admin/Enquiries';
import ContactMessages from '../pages/admin/ContactMessages';
import CareersApplications from '../pages/admin/CareersApplications';
import AdminProducts from '../pages/admin/Products';
import AdminServices from '../pages/admin/Services';
import GalleryAdmin from '../pages/admin/Gallery';
import AdminClients from '../pages/admin/Clients';
import AdminCompanyProfile from '../pages/admin/CompanyProfile';
import AdminSettings from '../pages/admin/AdminSettings';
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
        <Route path="/services/:slug" element={<ServiceDetail />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:slug" element={<ProductDetail />} />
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
          <Route path="enquiries" element={<Enquiries />} />
          <Route path="contact" element={<ContactMessages />} />
          <Route path="careers" element={<CareersApplications />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="services" element={<AdminServices />} />
          <Route path="gallery" element={<GalleryAdmin />} />
          <Route path="clients" element={<AdminClients />} />
          <Route path="company-profile" element={<AdminCompanyProfile />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default AppRoutes;
