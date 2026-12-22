import { Router } from 'express';
import { body, query } from 'express-validator';
import {
  listProducts,
  getProduct,
  getProductBySlugRoute,
  createProductItem,
  updateProductItem,
  toggleProductActive,
  removeProduct,
  listCategories,
} from '../../controllers/productController.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import validateRequest from '../../middleware/validateRequest.js';
import { csrfOriginCheck } from '../../middleware/security.js';
import { createUploader } from '../../middleware/upload.js';

const router = Router();
const productsUpload = createUploader('products');

const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

// Public: List products (active only)
const listProductsValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('pageSize').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('search').optional().trim(),
  query('category').optional().trim(),
  query('isActive').optional().isIn(['true', 'false']),
  query('isFeatured').optional().isIn(['true', 'false']),
  query('sortBy').optional().isIn(['createdAt', 'updatedAt', 'name', 'category', 'isFeatured']),
  query('sortOrder').optional().isIn(['asc', 'desc']),
];

router.get('/', listProductsValidation, validateRequest, listProducts);

// Public: Product categories
router.get('/categories', listCategories);

// Public: Product detail by slug
router.get('/slug/:slug', getProductBySlugRoute);

// Public: Product detail by id
router.get('/:id', getProduct);

// Admin: Create product (multipart image upload)
const createProductValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Product name is required')
    .isLength({ min: 3, max: 150 }),
  body('category')
    .trim()
    .notEmpty()
    .withMessage('Category is required'),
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
  body('isFeatured').optional().isBoolean(),
];

router.post(
  '/',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  productsUpload.array('images', 5),
  createProductValidation,
  validateRequest,
  createProductItem
);

// Admin: Update product
const updateProductValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 3, max: 150 }),
  body('category')
    .optional()
    .trim(),
  body('shortDescription')
    .optional()
    .trim()
    .isLength({ min: 10, max: 500 }),
  body('fullDescription')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 5000 }),
  body('isActive').optional().isBoolean(),
  body('isFeatured').optional().isBoolean(),
];

router.patch(
  '/:id',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  productsUpload.array('images', 5),
  updateProductValidation,
  validateRequest,
  updateProductItem
);

// Admin: Toggle product active status
router.patch(
  '/:id/status',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  toggleProductActive
);

// Admin: Delete product
router.delete(
  '/:id',
  csrfOriginCheck,
  authenticate,
  authorize('admin'),
  removeProduct
);

export default router;
