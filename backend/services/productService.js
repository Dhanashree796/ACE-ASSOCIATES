import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '..');

const deleteFile = (filePath) => {
  try {
    const resolved = path.resolve(BACKEND_ROOT, filePath);
    if (
      resolved.startsWith(path.join(BACKEND_ROOT, 'uploads') + path.sep) &&
      fs.existsSync(resolved)
    ) {
      fs.unlinkSync(resolved);
    }
  } catch {
    // Best-effort cleanup; do not fail the request if a file is already gone
  }
};

const VALID_SORT_FIELDS = ['createdAt', 'updatedAt', 'name', 'category', 'isFeatured', 'displayOrder'];

export const createProduct = async (data) => {
  const product = await Product.create(data);
  return product;
};

export const getProducts = async (options) => {
  const {
    page = 1,
    pageSize = 10,
    search,
    category,
    isActive,
    isFeatured,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    forPublic = false,
  } = options;

  const query = {};

  if (forPublic) {
    query.isActive = true;
  } else if (isActive !== undefined && isActive !== '') {
    query.isActive = isActive === 'true';
  }

  if (category) {
    query.category = category;
  }

  if (isFeatured !== undefined && isFeatured !== '') {
    query.isFeatured = isFeatured === 'true';
  }

  if (search) {
    query.$text = { $search: search };
  }

  if (!VALID_SORT_FIELDS.includes(sortBy)) {
    sortBy = 'createdAt';
  }

  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };
  const skip = (page - 1) * pageSize;

  const [data, total] = await Promise.all([
    Product.find(query).sort(sort).skip(skip).limit(pageSize).lean(),
    Product.countDocuments(query),
  ]);

  return { data, total, page, pageSize };
};

export const getProductById = async (id, forPublic = false) => {
  const query = forPublic ? { _id: id, isActive: true } : { _id: id };
  const product = await Product.findOne(query).lean();
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }
  return product;
};

export const getProductBySlug = async (slug, forPublic = false) => {
  const query = forPublic ? { slug, isActive: true } : { slug };
  const product = await Product.findOne(query).lean();
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }
  return product;
};

export const updateProduct = async (id, data) => {
  const { imagesToDelete, ...rest } = data;

  if (rest.slug) {
    const existing = await Product.findOne({ slug: rest.slug, _id: { $ne: id } });
    if (existing) {
      throw new ApiError(400, 'A product with this slug already exists');
    }
  }

  const product = await Product.findByIdAndUpdate(id, rest, {
    new: true,
    runValidators: true,
  }).lean();

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  if (Array.isArray(imagesToDelete) && imagesToDelete.length > 0) {
    const toDeleteSet = new Set(imagesToDelete);
    const currentImages = product.images || [];
    const deletedImages = currentImages.filter((img) => toDeleteSet.has(img.path));
    const remainingImages = currentImages.filter((img) => !toDeleteSet.has(img.path));

    deletedImages.forEach((img) => deleteFile(img.path));

    // Re-assign primary if the primary image was deleted
    if (deletedImages.length > 0 && remainingImages.length > 0) {
      const hadPrimary = deletedImages.some((img) => img.isPrimary);
      if (hadPrimary && !remainingImages.some((img) => img.isPrimary)) {
        remainingImages[0].isPrimary = true;
      }
    }

    if (deletedImages.length > 0) {
      await Product.findByIdAndUpdate(id, { images: remainingImages });
      product.images = remainingImages;
    }
  }

  return product;
};

export const toggleProductStatus = async (id) => {
  const product = await Product.findById(id).lean();
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  const updated = await Product.findByIdAndUpdate(
    id,
    { isActive: !product.isActive },
    { new: true }
  ).lean();

  return updated;
};

export const deleteProduct = async (id) => {
  const product = await Product.findByIdAndDelete(id);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }
  return product;
};

export const getCategories = async () => {
  const categories = await Product.distinct('category');
  return categories.sort();
};
