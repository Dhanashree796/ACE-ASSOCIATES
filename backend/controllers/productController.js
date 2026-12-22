import path from 'path';
import { fileURLToPath } from 'url';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import ApiError from '../utils/ApiError.js';
import Product from '../models/Product.js';
import {
  createProduct,
  getProducts,
  getProductById,
  getProductBySlug,
  updateProduct,
  toggleProductStatus,
  deleteProduct,
  getCategories,
} from '../services/productService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '..');

const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

const toImageUrl = (req, image) => {
  if (!image || !image.path) return null;
  const normalized = image.path.replace(/\\/g, '/');
  return `${req.protocol}://${req.get('host')}/${normalized}`;
};

const normalizeFeatures = (value) => {
  if (Array.isArray(value)) {
    return value.flatMap((item) => String(item).split(',')).map((s) => s.trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return [];
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.flatMap((item) => String(item).split(',')).map((s) => s.trim()).filter(Boolean);
      }
    } catch {
      // not JSON
    }
    return trimmed.split(/\r?\n|,/).map((s) => s.trim()).filter(Boolean);
  }
  return [];
};

const toProductResponse = (req, product) => {
  if (!product) return null;
  const doc = product.toObject ? product.toObject() : product;
  return {
    ...doc,
    images: (doc.images || []).map((img) => ({
      ...img,
      url: toImageUrl(req, img),
    })),
  };
};

export const listProducts = asyncHandler(async (req, res) => {
  const result = await getProducts({ ...req.query, forPublic: true });
  const data = result.data.map((p) => toProductResponse(req, p));
  return sendSuccess(
    res,
    200,
    { ...result, data },
    'Products retrieved successfully'
  );
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await getProductById(req.params.id, true);
  return sendSuccess(
    res,
    200,
    { product: toProductResponse(req, product) },
    'Product retrieved successfully'
  );
});

export const getProductBySlugRoute = asyncHandler(async (req, res) => {
  const product = await getProductBySlug(req.params.slug, true);
  return sendSuccess(
    res,
    200,
    { product: toProductResponse(req, product) },
    'Product retrieved successfully'
  );
});

export const createProductItem = asyncHandler(async (req, res) => {
  const images = (req.files || []).map((file) => ({
    path: path.relative(BACKEND_ROOT, file.path).replace(/\\/g, '/'),
    originalName: file.originalname,
    isPrimary: false,
  }));

  if (images.length > 0) {
    images[0].isPrimary = true;
  }

  const slug = req.body.slug || slugify(req.body.name);
  const features = normalizeFeatures(req.body.features);

  const product = await createProduct({
    ...req.body,
    ...(req.body.features !== undefined ? { features } : {}),
    slug,
    images,
  });

  return sendSuccess(
    res,
    201,
    { product: toProductResponse(req, product) },
    'Product created successfully'
  );
});

export const updateProductItem = asyncHandler(async (req, res) => {
  const updateData = { ...req.body };
  if (updateData.name && !updateData.slug) {
    updateData.slug = slugify(updateData.name);
  }
  if (updateData.features !== undefined) {
    updateData.features = normalizeFeatures(updateData.features);
  }

  let imagesToDelete = [];
  if (updateData.imagesToDelete) {
    try {
      imagesToDelete = JSON.parse(updateData.imagesToDelete);
    } catch {
      imagesToDelete = [];
    }
  }

  const product = await updateProduct(req.params.id, {
    ...updateData,
    imagesToDelete,
  });

  // Append newly uploaded images
  const newImages = (req.files || []).map((file) => ({
    path: path.relative(BACKEND_ROOT, file.path).replace(/\\/g, '/'),
    originalName: file.originalname,
    isPrimary: false,
  }));

  if (newImages.length > 0) {
    const currentImages = product.images || [];
    const hasPrimary = currentImages.some((img) => img.isPrimary);
    newImages.forEach((img, index) => {
      if (!hasPrimary && index === 0) img.isPrimary = true;
    });
    const allImages = [...currentImages, ...newImages];
    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      { images: allImages },
      { new: true, runValidators: true }
    ).lean();
    product.images = (updated && updated.images) || allImages;
  }

  return sendSuccess(
    res,
    200,
    { product: toProductResponse(req, product) },
    'Product updated successfully'
  );
});

export const toggleProductActive = asyncHandler(async (req, res) => {
  const product = await toggleProductStatus(req.params.id);
  return sendSuccess(
    res,
    200,
    { product: toProductResponse(req, product) },
    `Product marked as ${product.isActive ? 'active' : 'inactive'}`
  );
});

export const removeProduct = asyncHandler(async (req, res) => {
  await deleteProduct(req.params.id);
  return sendSuccess(res, 200, null, 'Product deleted successfully');
});

export const listCategories = asyncHandler(async (req, res) => {
  const categories = await getCategories();
  return sendSuccess(res, 200, { categories }, 'Product categories retrieved successfully');
});
