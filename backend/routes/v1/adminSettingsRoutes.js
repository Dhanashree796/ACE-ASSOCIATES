import { Router } from 'express';
import { body } from 'express-validator';
import {
  getAdminProfileHandler,
  updateAdminProfileHandler,
  changeAdminPasswordHandler,
} from '../../controllers/adminSettingsController.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import validateRequest from '../../middleware/validateRequest.js';
import { csrfOriginCheck } from '../../middleware/security.js';

const router = Router();

// Admin: Get admin profile
router.get(
  '/profile',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  getAdminProfileHandler
);

// Admin: Update admin profile
const updateProfileValidation = [
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Name cannot be empty')
    .isLength({ min: 2, max: 100 }),
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
];

router.patch(
  '/profile',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  updateProfileValidation,
  validateRequest,
  updateAdminProfileHandler
);

// Admin: Change password
const changePasswordValidation = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .notEmpty()
    .withMessage('New password is required')
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters'),
];

router.patch(
  '/password',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  changePasswordValidation,
  validateRequest,
  changeAdminPasswordHandler
);

export default router;
