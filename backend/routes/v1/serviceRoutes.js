import { Router } from 'express';
import { body, query } from 'express-validator';
import {
  listServices,
  getService,
  getServiceBySlugRoute,
  createServiceItem,
  updateServiceItem,
  toggleServiceActive,
  removeService,
} from '../../controllers/serviceController.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import validateRequest from '../../middleware/validateRequest.js';
import { csrfOriginCheck } from '../../middleware/security.js';
import { createUploader } from '../../middleware/upload.js';

const router = Router();
const serviceUpload = createUploader('services');

const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

// Public: List services (active only)
const listServicesValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('pageSize').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('search').optional().trim(),
  query('isActive').optional().isIn(['true', 'false']),
  query('sortBy').optional().isIn(['createdAt', 'updatedAt', 'title', 'displayOrder']),
  query('sortOrder').optional().isIn(['asc', 'desc']),
];

router.get('/', listServicesValidation, validateRequest, listServices);

// Public: Service detail by slug
router.get('/slug/:slug', getServiceBySlugRoute);

// Public: Service detail by id
router.get('/:id', getService);

// Admin: Create service (single image upload)
const createServiceValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Service title is required')
    .isLength({ min: 3, max: 150 }),
  body('shortDescription')
    .trim()
    .notEmpty()
    .withMessage('Short description is required')
    .isLength({ min: 10, max: 500 }),
  body('fullDescription')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 5000 }),
  body('isActive').optional().isBoolean(),
  body('displayOrder').optional().isInt({ min: 0 }),
];

router.post(
  '/',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  serviceUpload.single('image'),
  createServiceValidation,
  validateRequest,
  createServiceItem
);

// Admin: Update service
const updateServiceValidation = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 150 }),
  body('shortDescription')
    .optional()
    .trim()
    .isLength({ min: 10, max: 500 }),
  body('fullDescription')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 5000 }),
  body('isActive').optional().isBoolean(),
  body('displayOrder').optional().isInt({ min: 0 }),
];

router.patch(
  '/:id',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  updateServiceValidation,
  validateRequest,
  updateServiceItem
);

// Admin: Toggle service active status
router.patch(
  '/:id/status',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  toggleServiceActive
);

// Admin: Delete service
router.delete(
  '/:id',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  removeService
);

export default router;
