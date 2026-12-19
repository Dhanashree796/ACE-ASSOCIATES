import { Router } from 'express';
import { body, query } from 'express-validator';
import {
  listGalleryItems,
  getGalleryItem,
  listGalleryCategories,
  createGalleryItemAdmin,
  updateGalleryItemAdmin,
  toggleGalleryItemAdmin,
  removeGalleryItem,
} from '../../controllers/galleryController.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import validateRequest from '../../middleware/validateRequest.js';
import { csrfOriginCheck } from '../../middleware/security.js';
import { createUploader } from '../../middleware/upload.js';

const router = Router();
const galleryUpload = createUploader('gallery');

// Public: List gallery items (active only)
const listGalleryValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('pageSize').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('search').optional().trim(),
  query('category').optional().trim(),
  query('isActive').optional().isIn(['true', 'false']),
  query('isFeatured').optional().isIn(['true', 'false']),
  query('sortBy').optional().isIn(['createdAt', 'updatedAt', 'title', 'category', 'displayOrder']),
  query('sortOrder').optional().isIn(['asc', 'desc']),
];

router.get('/', listGalleryValidation, validateRequest, listGalleryItems);

// Public: Gallery categories
router.get('/categories', listGalleryCategories);

// Public: Gallery item detail
router.get('/:id', getGalleryItem);

// Admin: Create gallery item (multipart image upload)
const createGalleryValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 3, max: 150 }),
  body('category')
    .trim()
    .notEmpty()
    .withMessage('Category is required'),
  body('description')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 1000 }),
  body('isActive').optional().isBoolean(),
  body('isFeatured').optional().isBoolean(),
  body('displayOrder').optional().isInt({ min: 0 }),
];

router.post(
  '/',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  galleryUpload.array('images', 10),
  createGalleryValidation,
  validateRequest,
  createGalleryItemAdmin
);

// Admin: Update gallery item
const updateGalleryValidation = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 150 }),
  body('category')
    .optional()
    .trim(),
  body('description')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 1000 }),
  body('isActive').optional().isBoolean(),
  body('isFeatured').optional().isBoolean(),
  body('displayOrder').optional().isInt({ min: 0 }),
];

router.patch(
  '/:id',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  galleryUpload.array('images', 10),
  updateGalleryValidation,
  validateRequest,
  updateGalleryItemAdmin
);

// Admin: Toggle gallery item active status
router.patch(
  '/:id/status',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  toggleGalleryItemAdmin
);

// Admin: Delete gallery item
router.delete(
  '/:id',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  removeGalleryItem
);

export default router;
