import { Router } from 'express';
import { body, query } from 'express-validator';
import {
  submitEnquiry,
  listEnquiries,
  getEnquiry,
  changeEnquiryStatus,
  addEnquiryInternalNote,
  removeEnquiry,
  createEnquiryAdmin,
} from '../../controllers/enquiryController.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import validateRequest from '../../middleware/validateRequest.js';
import { csrfOriginCheck } from '../../middleware/security.js';
import multer from 'multer';

const router = Router();

// Public: Submit enquiry (no auth required)
const submitEnquiryValidation = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters'),
  body('companyName')
    .trim()
    .notEmpty()
    .withMessage('Company name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Company name must be between 2 and 100 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^[0-9+\-\s()]{7,18}$/)
    .withMessage('Please provide a valid phone number'),
  body('interest')
    .trim()
    .notEmpty()
    .withMessage('Interest is required'),
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject is required')
    .isLength({ min: 3, max: 200 })
    .withMessage('Subject must be between 3 and 200 characters'),
  body('requirement')
    .trim()
    .notEmpty()
    .withMessage('Requirement is required')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Requirement must be between 10 and 2000 characters'),
];

router.post('/', csrfOriginCheck, submitEnquiryValidation, validateRequest, submitEnquiry);

// Admin: Create enquiry (auth required)
const createEnquiryAdminValidation = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 100 }),
  body('companyName')
    .trim()
    .notEmpty()
    .withMessage('Company name is required')
    .isLength({ min: 2, max: 100 }),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^[0-9+\-\s()]{7,18}$/)
    .withMessage('Please provide a valid phone number'),
  body('interest')
    .trim()
    .notEmpty()
    .withMessage('Interest is required'),
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject is required')
    .isLength({ min: 3, max: 200 }),
  body('requirement')
    .trim()
    .notEmpty()
    .withMessage('Requirement is required')
    .isLength({ min: 10, max: 2000 }),
];

router.post(
  '/admin',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  multer().none(),
  createEnquiryAdminValidation,
  validateRequest,
  createEnquiryAdmin
);

// Admin: List enquiries (auth required)
const listEnquiriesValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('pageSize').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('search').optional().trim(),
  query('status').optional().isIn(['new', 'in-progress', 'replied', 'responded', 'closed']),
  query('sortBy').optional().isIn(['createdAt', 'updatedAt', 'fullName', 'email', 'status']),
  query('sortOrder').optional().isIn(['asc', 'desc']),
];

router.get(
  '/',
  authenticate,
  authorize('admin'),
  listEnquiriesValidation,
  validateRequest,
  listEnquiries
);

// Admin: Get single enquiry
router.get(
  '/:id',
  authenticate,
  authorize('admin'),
  getEnquiry
);

// Admin: Update enquiry status
const updateStatusValidation = [
  body('status')
    .trim()
    .notEmpty()
    .withMessage('Status is required')
    .isIn(['new', 'in-progress', 'replied', 'responded', 'closed'])
    .withMessage('Invalid status value'),
];

router.patch(
  '/:id/status',
  authenticate,
  authorize('admin'),
  updateStatusValidation,
  validateRequest,
  changeEnquiryStatus
);

// Admin: Add internal note
const addNoteValidation = [
  body('note')
    .trim()
    .notEmpty()
    .withMessage('Note is required')
    .isLength({ max: 1000 })
    .withMessage('Note cannot exceed 1000 characters'),
];

router.patch(
  '/:id/notes',
  authenticate,
  authorize('admin'),
  addNoteValidation,
  validateRequest,
  addEnquiryInternalNote
);

// Admin: Delete enquiry
router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  removeEnquiry
);

export default router;
