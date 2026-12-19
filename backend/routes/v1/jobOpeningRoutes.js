import { Router } from 'express';
import { body, query } from 'express-validator';
import {
  createOpening,
  listOpenings,
  getOpening,
  updateOpening,
  removeOpening,
} from '../../controllers/jobOpeningController.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import validateRequest from '../../middleware/validateRequest.js';
import { csrfOriginCheck } from '../../middleware/security.js';

const router = Router();

// Public: List job openings (no auth required)
const listOpeningsValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('pageSize').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('search').optional().trim(),
  query('isActive').optional().isIn(['true', 'false']),
  query('sortBy').optional().isIn(['createdAt', 'updatedAt', 'title', 'department', 'location']),
  query('sortOrder').optional().isIn(['asc', 'desc']),
];

router.get('/', listOpeningsValidation, validateRequest, listOpenings);

// Public: Get single job opening (no auth required)
router.get('/:id', getOpening);

// Admin: Create job opening
const createOpeningValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Job title is required')
    .isLength({ min: 3, max: 150 }),
  body('department')
    .trim()
    .notEmpty()
    .withMessage('Department is required'),
  body('location')
    .trim()
    .notEmpty()
    .withMessage('Location is required'),
  body('type')
    .optional()
    .isIn(['Full-time', 'Part-time', 'Contract', 'Internship']),
  body('summary')
    .trim()
    .notEmpty()
    .withMessage('Summary is required')
    .isLength({ min: 10, max: 500 }),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 }),
  body('isActive').optional().isBoolean(),
  body('isFeatured').optional().isBoolean(),
  body('deadline')
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage('Please provide a valid deadline date'),
];

router.post(
  '/',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  createOpeningValidation,
  validateRequest,
  createOpening
);

// Admin: Update job opening
router.patch(
  '/:id',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  updateOpening
);

// Admin: Delete job opening
router.delete(
  '/:id',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  removeOpening
);

export default router;
