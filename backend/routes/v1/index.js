import { Router } from 'express';
import { createPlaceholderRouter } from '../../utils/notImplementedRouter.js';
import healthRoutes from '../healthRoutes.js';
import authRoutes from './authRoutes.js';
import enquiryRoutes from './enquiryRoutes.js';
import contactRoutes from './contactRoutes.js';
import jobOpeningRoutes from './jobOpeningRoutes.js';
import jobApplicationRoutes from './jobApplicationRoutes.js';
import productRoutes from './productRoutes.js';
import serviceRoutes from './serviceRoutes.js';
import galleryRoutes from './galleryRoutes.js';
import clientRoutes from './clientRoutes.js';
import companyProfileRoutes from './companyProfileRoutes.js';
import adminSettingsRoutes from './adminSettingsRoutes.js';

const v1Router = Router();

v1Router.use('/health', healthRoutes);
v1Router.use('/auth', authRoutes);
v1Router.use('/enquiries', enquiryRoutes);
v1Router.use('/contact', contactRoutes);

// Job openings (public listings + admin CRUD)
v1Router.use('/job-openings', jobOpeningRoutes);

// Job applications (public submit + admin management)
v1Router.use('/careers', jobApplicationRoutes);

// Products (public listings + admin CRUD)
v1Router.use('/products', productRoutes);

// Services (public listings + admin CRUD)
v1Router.use('/services', serviceRoutes);

// Gallery (public listings + admin CRUD)
v1Router.use('/gallery', galleryRoutes);

// Clients (public listings + admin CRUD)
v1Router.use('/clients', clientRoutes);

// Company Profile (public read + admin write)
v1Router.use('/company-profile', companyProfileRoutes);

// Admin Settings (profile + password change)
v1Router.use('/admin/settings', adminSettingsRoutes);

const FUTURE_MODULES = [
  { path: '/company-settings', name: 'Company Settings' },
];

FUTURE_MODULES.forEach(({ path, name }) => {
  v1Router.use(path, createPlaceholderRouter(name));
});

export default v1Router;
