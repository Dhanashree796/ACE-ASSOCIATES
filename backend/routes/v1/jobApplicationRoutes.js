import { Router } from 'express';
import { body, query } from 'express-validator';
import {
  submitApplication,
  createApplicationAdmin,
  listApplications,
  getApplication,
  changeApplicationStatus,
  addApplicationInternalNote,
  removeApplication,
  downloadResume,
} from '../../controllers/jobApplicationController.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import validateRequest from '../../middleware/validateRequest.js';
import { csrfOriginCheck } from '../../middleware/security.js';
import { createUploader } from '../../middleware/upload.js';

const router = Router();
const resumeUpload = createUploader('resumes');

// Public: Submit job application (no auth required, multipart resume upload)
const submitApplicationValidation = [
  body('applicantName')
    .trim()
    .notEmpty()
    .withMessage('Applicant name is required')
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
  body('position')
    .trim()
    .notEmpty()
    .withMessage('Position is required')
    .isLength({ max: 150 }),
  body('coverLetter')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 2000 }),
];

router.post(
  '/',
  csrfOriginCheck,
  resumeUpload.single('resume'),
  submitApplicationValidation,
  validateRequest,
  submitApplication
);

// Admin: Create job application (auth required, multipart resume upload)
const createApplicationAdminValidation = [
  body('applicantName')
    .trim()
    .notEmpty()
    .withMessage('Applicant name is required')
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
  body('position')
    .trim()
    .notEmpty()
    .withMessage('Position is required')
    .isLength({ max: 150 }),
  body('coverLetter')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 2000 }),
];

router.post(
  '/admin',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  resumeUpload.single('resume'),
  createApplicationAdminValidation,
  validateRequest,
  createApplicationAdmin
);

// Admin: List job applications (auth required)
const listApplicationsValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('pageSize').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('search').optional().trim(),
  query('status').optional().isIn(['new', 'reviewing', 'shortlisted', 'rejected', 'hired']),
  query('sortBy').optional().isIn(['createdAt', 'updatedAt', 'applicantName', 'email', 'position', 'status']),
  query('sortOrder').optional().isIn(['asc', 'desc']),
];

router.get(
  '/',
  authenticate,
  authorize('admin'),
  listApplicationsValidation,
  validateRequest,
  listApplications
);

// Admin: Get single job application
router.get(
  '/:id',
  authenticate,
  authorize('admin'),
  getApplication
);

// Admin: Download resume
router.get(
  '/:id/resume',
  authenticate,
  authorize('admin'),
  downloadResume
);

// Admin: Update application status
const updateStatusValidation = [
  body('status')
    .trim()
    .notEmpty()
    .withMessage('Status is required')
    .isIn(['new', 'reviewing', 'shortlisted', 'rejected', 'hired'])
    .withMessage('Invalid status value'),
];

router.patch(
  '/:id/status',
  authenticate,
  authorize('admin'),
  updateStatusValidation,
  validateRequest,
  changeApplicationStatus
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
  addApplicationInternalNote
);

// Admin: Delete job application
router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  removeApplication
);

export default router;
