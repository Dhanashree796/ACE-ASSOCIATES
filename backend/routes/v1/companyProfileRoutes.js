import { Router } from 'express';
import { body } from 'express-validator';
import multer from 'multer';
import {
  getCompanyProfilePublic,
  getCompanyProfileAdmin,
  updateCompanyProfileAdmin,
  uploadCompanyProfilePdf,
  downloadCompanyProfilePdf,
} from '../../controllers/companyProfileController.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import validateRequest from '../../middleware/validateRequest.js';
import { csrfOriginCheck } from '../../middleware/security.js';
import { createUploader } from '../../middleware/upload.js';

const router = Router();
const pdfUpload = createUploader('company-profile');
const profileFormParser = multer();

// Public: Get company profile (public info only)
router.get('/', getCompanyProfilePublic);

// Admin: Get company profile
router.get(
  '/admin',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  getCompanyProfileAdmin
);

// Admin: Update company profile
const updateProfileValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ max: 150 }),
  body('tagline')
    .optional()
    .trim()
    .isLength({ max: 200 }),
  body('established')
    .optional()
    .trim()
    .isLength({ max: 50 }),
  body('proprietor')
    .optional()
    .trim()
    .isLength({ max: 100 }),
  body('address')
    .optional()
    .trim()
    .isLength({ max: 500 }),
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail(),
  body('overview')
    .optional()
    .trim()
    .isLength({ max: 2000 }),
  body('history')
    .optional()
    .trim()
    .isLength({ max: 2000 }),
  body('mission')
    .optional()
    .trim()
    .isLength({ max: 1000 }),
  body('vision')
    .optional()
    .trim()
    .isLength({ max: 1000 }),
  body('isPublic').optional().isBoolean(),
];

router.patch(
  '/admin',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  profileFormParser.none(),
  updateProfileValidation,
  validateRequest,
  updateCompanyProfileAdmin
);

// Admin: Upload/replace company profile PDF
router.post(
  '/admin/pdf',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  pdfUpload.single('profilePdf'),
  uploadCompanyProfilePdf
);

// Admin: Download company profile PDF
router.get(
  '/admin/pdf',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  downloadCompanyProfilePdf
);

export default router;
