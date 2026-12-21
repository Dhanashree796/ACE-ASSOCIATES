import path from 'path';
import { fileURLToPath } from 'url';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import {
  createGalleryItem,
  getGalleryItems,
  getGalleryItemById,
  updateGalleryItem,
  toggleGalleryItemStatus,
  deleteGalleryItem,
  getGalleryCategories,
} from '../services/galleryService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '..');

const toImageUrl = (req, image) => {
  if (!image || !image.path) return null;
  const normalized = image.path.replace(/\\/g, '/');
  return `${req.protocol}://${req.get('host')}/${normalized}`;
};

const toGalleryResponse = (req, item) => {
  if (!item) return null;
  const doc = item.toObject ? item.toObject() : item;
  return {
    ...doc,
    images: (doc.images || []).map((img) => ({
      ...img,
      url: toImageUrl(req, img),
    })),
  };
};

export const listGalleryItems = asyncHandler(async (req, res) => {
  const result = await getGalleryItems({ ...req.query, forPublic: true });
  const data = result.data.map((item) => toGalleryResponse(req, item));
  return sendSuccess(
    res,
    200,
    { ...result, data },
    'Gallery items retrieved successfully'
  );
});

export const getGalleryItem = asyncHandler(async (req, res) => {
  const item = await getGalleryItemById(req.params.id, true);
  return sendSuccess(
    res,
    200,
    { item: toGalleryResponse(req, item) },
    'Gallery item retrieved successfully'
  );
});

export const listGalleryCategories = asyncHandler(async (req, res) => {
  const categories = await getGalleryCategories();
  return sendSuccess(
    res,
    200,
    { categories },
    'Gallery categories retrieved successfully'
  );
});

export const createGalleryItemAdmin = asyncHandler(async (req, res) => {
  const images = (req.files || []).map((file) => ({
    path: path.relative(BACKEND_ROOT, file.path).replace(/\\/g, '/'),
    originalName: file.originalname,
  }));

  const galleryItem = await createGalleryItem({
    ...req.body,
    images,
  });

  return sendSuccess(
    res,
    201,
    { item: toGalleryResponse(req, galleryItem) },
    'Gallery item created successfully'
  );
});

export const updateGalleryItemAdmin = asyncHandler(async (req, res) => {
  const updateData = { ...req.body };

  let imagesToDelete = [];
  if (updateData.imagesToDelete) {
    try {
      imagesToDelete = JSON.parse(updateData.imagesToDelete);
    } catch {
      imagesToDelete = [];
    }
  }

  const newImages = (req.files || []).map((file) => ({
    path: path.relative(BACKEND_ROOT, file.path).replace(/\\/g, '/'),
    originalName: file.originalname,
  }));

  const item = await updateGalleryItem(req.params.id, {
    ...updateData,
    imagesToDelete,
  });

  if (newImages.length > 0) {
    const currentImages = item.images || [];
    const allImages = [...currentImages, ...newImages];
    const updated = await Gallery.findByIdAndUpdate(
      req.params.id,
      { images: allImages },
      { new: true }
    ).lean();
    item.images = (updated && updated.images) || allImages;
  }

  return sendSuccess(
    res,
    200,
    { item: toGalleryResponse(req, item) },
    'Gallery item updated successfully'
  );
});

export const toggleGalleryItemAdmin = asyncHandler(async (req, res) => {
  const item = await toggleGalleryItemStatus(req.params.id);
  return sendSuccess(
    res,
    200,
    { item: toGalleryResponse(req, item) },
    `Gallery item marked as ${item.isActive ? 'active' : 'inactive'}`
  );
});

export const removeGalleryItem = asyncHandler(async (req, res) => {
  await deleteGalleryItem(req.params.id);
  return sendSuccess(res, 200, null, 'Gallery item deleted successfully');
});
