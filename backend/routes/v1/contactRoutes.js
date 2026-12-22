import { Router } from 'express';
import { body, query } from 'express-validator';
import {
  submitContactMessage,
  createContactMessageAdmin,
  listContactMessages,
  getContactMessage,
  markContactMessageRead,
  changeContactMessageStatus,
  addContactInternalNote,
  removeContactMessage,
} from '../../controllers/contactController.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import validateRequest from '../../middleware/validateRequest.js';
import { csrfOriginCheck } from '../../middleware/security.js';
import multer from 'multer';

const router = Router();

// Public: Submit contact message (no auth required)
const submitContactValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('phone')
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^[0-9+\-\s()]{7,18}$/)
    .withMessage('Please provide a valid phone number'),
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject is required')
    .isLength({ min: 3, max: 200 })
    .withMessage('Subject must be between 3 and 200 characters'),
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Message must be between 10 and 2000 characters'),
];

router.post('/', csrfOriginCheck, submitContactValidation, validateRequest, submitContactMessage);

// Admin: Create contact message (auth required)
router.post(
  '/admin',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  multer().none(),
  submitContactValidation,
  validateRequest,
  createContactMessageAdmin
);

// Admin: List contact messages (auth required)
const listContactValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('pageSize').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('search').optional().trim(),
  query('isRead').optional().isIn(['true', 'false']),
  query('sortBy').optional().isIn(['createdAt', 'updatedAt', 'name', 'email', 'subject', 'isRead']),
  query('sortOrder').optional().isIn(['asc', 'desc']),
];

router.get(
  '/',
  authenticate,
  authorize('admin'),
  listContactValidation,
  validateRequest,
  listContactMessages
);

// Admin: Get single contact message
router.get(
  '/:id',
  authenticate,
  authorize('admin'),
  getContactMessage
);

// Admin: Mark contact message as read
router.patch(
  '/:id/read',
  authenticate,
  authorize('admin'),
  markContactMessageRead
);

// Admin: Update contact message read status
const updateStatusValidation = [
  body('isRead').isBoolean().withMessage('isRead must be a boolean'),
];

router.patch(
  '/:id/status',
  authenticate,
  authorize('admin'),
  updateStatusValidation,
  validateRequest,
  changeContactMessageStatus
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
  addContactInternalNote
);

// Admin: Delete contact message
router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  removeContactMessage
);

export default router;
