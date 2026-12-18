import { Router } from 'express';
import healthRoutes from '../healthRoutes.js';
import authRoutes from './authRoutes.js';
import { createPlaceholderRouter } from '../../utils/notImplementedRouter.js';

const v1Router = Router();

v1Router.use('/health', healthRoutes);
v1Router.use('/auth', authRoutes);

const FUTURE_MODULES = [
  { path: '/enquiries', name: 'Enquiries' },
  { path: '/contact', name: 'Contact' },
  { path: '/careers', name: 'Careers' },
  { path: '/products', name: 'Products' },
  { path: '/services', name: 'Services' },
  { path: '/gallery', name: 'Gallery' },
  { path: '/clients', name: 'Clients' },
  { path: '/company-profile', name: 'Company Profile' },
  { path: '/job-openings', name: 'Job Openings' },
];

FUTURE_MODULES.forEach(({ path, name }) => {
  v1Router.use(path, createPlaceholderRouter(name));
});

export default v1Router;
