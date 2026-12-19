import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Gallery from '../models/Gallery.js';
import ApiError from '../utils/ApiError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '..');

const VALID_SORT_FIELDS = ['createdAt', 'updatedAt', 'title', 'category', 'displayOrder'];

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

export const createGalleryItem = async (data) => {
  const galleryItem = await Gallery.create(data);
  return galleryItem;
};

export const getGalleryItems = async (options) => {
  const {
    page = 1,
    pageSize = 10,
    search,
    category,
    isActive,
    isFeatured,
    sortBy = 'displayOrder',
    sortOrder = 'asc',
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
    sortBy = 'displayOrder';
  }

  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };
  const skip = (page - 1) * pageSize;

  const [data, total] = await Promise.all([
    Gallery.find(query).sort(sort).skip(skip).limit(pageSize).lean(),
    Gallery.countDocuments(query),
  ]);

  return { data, total, page, pageSize };
};

export const getGalleryItemById = async (id, forPublic = false) => {
  const query = forPublic ? { _id: id, isActive: true } : { _id: id };
  const item = await Gallery.findOne(query).lean();
  if (!item) {
    throw new ApiError(404, 'Gallery item not found');
  }
  return item;
};

export const updateGalleryItem = async (id, data) => {
  const { imagesToDelete, ...rest } = data;

  if (rest.slug) {
    const existing = await Gallery.findOne({ slug: rest.slug, _id: { $ne: id } });
    if (existing) {
      throw new ApiError(400, 'A gallery item with this slug already exists');
    }
  }

  const item = await Gallery.findByIdAndUpdate(id, rest, {
    new: true,
    runValidators: true,
  }).lean();

  if (!item) {
    throw new ApiError(404, 'Gallery item not found');
  }

  if (Array.isArray(imagesToDelete) && imagesToDelete.length > 0) {
    const toDeleteSet = new Set(imagesToDelete);
    const currentImages = item.images || [];
    const deletedImages = currentImages.filter((img) => toDeleteSet.has(img.path));
    const remainingImages = currentImages.filter((img) => !toDeleteSet.has(img.path));

    deletedImages.forEach((img) => deleteFile(img.path));

    if (deletedImages.length > 0) {
      await Gallery.findByIdAndUpdate(id, { images: remainingImages });
      item.images = remainingImages;
    }
  }

  return item;
};

export const toggleGalleryItemStatus = async (id) => {
  const item = await Gallery.findById(id).lean();
  if (!item) {
    throw new ApiError(404, 'Gallery item not found');
  }

  const updated = await Gallery.findByIdAndUpdate(
    id,
    { isActive: !item.isActive },
    { new: true }
  ).lean();

  return updated;
};

export const deleteGalleryItem = async (id) => {
  const item = await Gallery.findById(id).lean();
  if (!item) {
    throw new ApiError(404, 'Gallery item not found');
  }

  (item.images || []).forEach((img) => deleteFile(img.path));

  await Gallery.findByIdAndDelete(id);
  return item;
};

export const getGalleryCategories = async () => {
  const categories = await Gallery.distinct('category');
  return categories.sort();
};
