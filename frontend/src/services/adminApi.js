import api from './api';

const handleError = (err, context) => {
  console.error(`[Admin API] ${context} failed:`, err);
  throw err;
};

// Generic request helpers
export const adminGet = async (endpoint, params) => {
  try {
    const { data } = await api.get(endpoint, { params });
    return data;
  } catch (err) {
    handleError(err, `GET ${endpoint}`);
  }
};

export const adminPost = async (endpoint, body) => {
  try {
    const { data } = await api.post(endpoint, body);
    return data;
  } catch (err) {
    handleError(err, `POST ${endpoint}`);
  }
};

export const adminPatch = async (endpoint, body) => {
  try {
    const { data } = await api.patch(endpoint, body);
    return data;
  } catch (err) {
    handleError(err, `PATCH ${endpoint}`);
  }
};

export const adminDelete = async (endpoint) => {
  try {
    const { data } = await api.delete(endpoint);
    return data;
  } catch (err) {
    handleError(err, `DELETE ${endpoint}`);
  }
};

// Module: Enquiries
export const fetchEnquiries = (params) => adminGet('/enquiries', params);
export const getEnquiry = (id) => adminGet(`/enquiries/${id}`);
export const createEnquiry = (body) => adminPost('/enquiries/admin', body);
export const updateEnquiryStatus = (id, status) =>
  adminPatch(`/enquiries/${id}/status`, { status });
export const addEnquiryNote = (id, note) =>
  adminPatch(`/enquiries/${id}/notes`, { note });
export const deleteEnquiry = (id) => adminDelete(`/enquiries/${id}`);

// Module: Contact Messages
export const fetchContactMessages = (params) => adminGet('/contact', params);
export const getContactMessage = (id) => adminGet(`/contact/${id}`);
export const createContactMessage = (body) => adminPost('/contact/admin', body);
export const markContactRead = (id) => adminPatch(`/contact/${id}/read`);
export const updateContactStatus = (id, isRead) =>
  adminPatch(`/contact/${id}/status`, { isRead });
export const addContactNote = (id, note) =>
  adminPatch(`/contact/${id}/notes`, { note });
export const deleteContactMessage = (id) => adminDelete(`/contact/${id}`);

// Module: Careers & Applications
export const fetchCareerApplications = (params) => adminGet('/careers', params);
export const getCareerApplication = (id) => adminGet(`/careers/${id}`);
export const updateApplicationStatus = (id, status) =>
  adminPatch(`/careers/${id}/status`, { status });
export const addApplicationNote = (id, note) =>
  adminPatch(`/careers/${id}/notes`, { note });
export const createApplication = (body) => adminPost('/careers/admin', body);
export const deleteCareerApplication = (id) => adminDelete(`/careers/${id}`);

// Module: Job Openings
export const fetchJobOpenings = (params) => adminGet('/job-openings', params);
export const getJobOpening = (id) => adminGet(`/job-openings/${id}`);
export const createJobOpening = (body) => adminPost('/job-openings', body);
export const updateJobOpening = (id, body) =>
  adminPatch(`/job-openings/${id}`, body);
export const deleteJobOpening = (id) => adminDelete(`/job-openings/${id}`);

// Module: Products
export const fetchProducts = (params) => adminGet('/products', params);
export const getProduct = (id) => adminGet(`/products/${id}`);
export const createProduct = (body) => adminPost('/products', body);
export const updateProduct = (id, body) => adminPatch(`/products/${id}`, body);
export const deleteProduct = (id) => adminDelete(`/products/${id}`);

// Module: Services
export const fetchServices = (params) => adminGet('/services', params);
export const getService = (id) => adminGet(`/services/${id}`);
export const createService = (body) => adminPost('/services', body);
export const updateService = (id, body) => adminPatch(`/services/${id}`, body);
export const deleteService = (id) => adminDelete(`/services/${id}`);

// Module: Gallery
export const fetchGallery = (params) => adminGet('/gallery', params);
export const getGalleryItem = (id) => adminGet(`/gallery/${id}`);
export const createGalleryItem = (body) => adminPost('/gallery', body);
export const updateGalleryItem = (id, body) => adminPatch(`/gallery/${id}`, body);
export const deleteGalleryItem = (id) => adminDelete(`/gallery/${id}`);
export const toggleGalleryItem = (id, isActive) =>
  adminPatch(`/gallery/${id}/status`, {});

// Module: Clients
export const fetchClients = (params) => adminGet('/clients', params);
export const getClient = (id) => adminGet(`/clients/${id}`);
export const createClient = (body) => adminPost('/clients', body);
export const updateClient = (id, body) => adminPatch(`/clients/${id}`, body);
export const deleteClient = (id) => adminDelete(`/clients/${id}`);
export const toggleClient = (id, isActive) =>
  adminPatch(`/clients/${id}/status`, {});

// Module: Company Profile
export const fetchCompanyProfile = () => adminGet('/company-profile');
export const updateCompanyProfile = (body) =>
  adminPatch('/company-profile/admin', body);
export const uploadCompanyProfilePdf = (body) =>
  adminPost('/company-profile/admin/pdf', body);
export const downloadCompanyProfilePdf = () =>
  adminGet('/company-profile/admin/pdf');

// Module: Admin Settings
export const fetchAdminSettings = () => adminGet('/admin/settings');
export const updateAdminSettings = (body) => adminPatch('/admin/settings', body);
export const getAdminProfile = () => adminGet('/admin/settings/profile');
export const updateAdminProfile = (body) =>
  adminPatch('/admin/settings/profile', body);
export const changeAdminPassword = (body) =>
  adminPatch('/admin/settings/password', body);
