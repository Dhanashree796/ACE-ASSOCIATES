import { Router } from 'express';
import { body, query } from 'express-validator';
import {
  listClients,
  getClient,
  listClientIndustries,
  createClientAdmin,
  updateClientAdmin,
  toggleClientAdmin,
  removeClient,
} from '../../controllers/clientController.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import validateRequest from '../../middleware/validateRequest.js';
import { csrfOriginCheck } from '../../middleware/security.js';
import { createUploader } from '../../middleware/upload.js';

const router = Router();
const clientUpload = createUploader('clients');

// Public: List clients (active only)
const listClientsValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('pageSize').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('search').optional().trim(),
  query('industry').optional().trim(),
  query('isActive').optional().isIn(['true', 'false']),
  query('isFeatured').optional().isIn(['true', 'false']),
  query('sortBy').optional().isIn(['createdAt', 'updatedAt', 'companyName', 'industry', 'displayOrder']),
  query('sortOrder').optional().isIn(['asc', 'desc']),
];

router.get('/', listClientsValidation, validateRequest, listClients);

// Public: Client industries
router.get('/industries', listClientIndustries);

// Public: Client detail
router.get('/:id', getClient);

// Admin: Create client (single logo upload)
const createClientValidation = [
  body('companyName')
    .trim()
    .notEmpty()
    .withMessage('Company name is required')
    .isLength({ min: 2, max: 150 }),
  body('website')
    .optional({ checkFalsy: true })
    .trim()
    .isURL()
    .withMessage('Please provide a valid website URL'),
  body('description')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 500 }),
  body('industry')
    .optional()
    .trim()
    .isLength({ max: 100 }),
  body('isActive').optional().isBoolean(),
  body('isFeatured').optional().isBoolean(),
  body('displayOrder').optional().isInt({ min: 0 }),
];

router.post(
  '/',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  clientUpload.single('logo'),
  createClientValidation,
  validateRequest,
  createClientAdmin
);

// Admin: Update client
const updateClientValidation = [
  body('companyName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 150 }),
  body('website')
    .optional({ checkFalsy: true })
    .trim()
    .isURL()
    .withMessage('Please provide a valid website URL'),
  body('description')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 500 }),
  body('industry')
    .optional()
    .trim()
    .isLength({ max: 100 }),
  body('isActive').optional().isBoolean(),
  body('isFeatured').optional().isBoolean(),
  body('displayOrder').optional().isInt({ min: 0 }),
];

router.patch(
  '/:id',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  clientUpload.single('logo'),
  updateClientValidation,
  validateRequest,
  updateClientAdmin
);

// Admin: Toggle client active status
router.patch(
  '/:id/status',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  toggleClientAdmin
);

// Admin: Delete client
router.delete(
  '/:id',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  removeClient
);

export default router;
