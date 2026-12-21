import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import Service from '../models/Service.js';
import {
  createService,
  getServices,
  getServiceById,
  getServiceBySlug,
  updateService,
  toggleServiceStatus,
  deleteService,
} from '../services/serviceService.js';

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

const toImageUrl = (req, image) => {
  if (!image || !image.path) return null;
  const normalized = image.path.replace(/\\/g, '/');
  return `${req.protocol}://${req.get('host')}/${normalized}`;
};

const toServiceResponse = (req, service) => {
  if (!service) return null;
  const doc = service.toObject ? service.toObject() : service;
  return {
    ...doc,
    image: doc.image ? { ...doc.image, url: toImageUrl(req, doc.image) } : null,
  };
};

export const listServices = asyncHandler(async (req, res) => {
  const result = await getServices({ ...req.query, forPublic: true });
  const data = result.data.map((s) => toServiceResponse(req, s));
  return sendSuccess(
    res,
    200,
    { ...result, data },
    'Services retrieved successfully'
  );
});

export const getService = asyncHandler(async (req, res) => {
  const service = await getServiceById(req.params.id, true);
  return sendSuccess(
    res,
    200,
    { service: toServiceResponse(req, service) },
    'Service retrieved successfully'
  );
});

export const getServiceBySlugRoute = asyncHandler(async (req, res) => {
  const service = await getServiceBySlug(req.params.slug, true);
  return sendSuccess(
    res,
    200,
    { service: toServiceResponse(req, service) },
    'Service retrieved successfully'
  );
});

export const createServiceItem = asyncHandler(async (req, res) => {
  let image = null;
  if (req.file) {
    image = {
      path: path.relative(BACKEND_ROOT, req.file.path).replace(/\\/g, '/'),
      originalName: req.file.originalname,
    };
  }

  const slug = req.body.slug || slugify(req.body.title);

  const service = await createService({
    ...req.body,
    slug,
    image,
  });

  return sendSuccess(
    res,
    201,
    { service: toServiceResponse(req, service) },
    'Service created successfully'
  );
});

export const updateServiceItem = asyncHandler(async (req, res) => {
  const updateData = { ...req.body };
  if (updateData.title && !updateData.slug) {
    updateData.slug = slugify(updateData.title);
  }

  let imageToDelete = false;
  if (updateData.imageToDelete === 'true' || updateData.imageToDelete === true) {
    imageToDelete = true;
  }

  const service = await updateService(req.params.id, {
    ...updateData,
    imageToDelete,
  });

  // Replace image on new upload: delete the old file first
  if (req.file) {
    const current = await Service.findById(req.params.id).lean();
    if (current?.image) {
      deleteFile(current.image.path);
    }
    const image = {
      path: path.relative(BACKEND_ROOT, req.file.path).replace(/\\/g, '/'),
      originalName: req.file.originalname,
    };
    const updated = await Service.findByIdAndUpdate(
      req.params.id,
      { image },
      { new: true }
    ).lean();
    service.image = (updated && updated.image) || image;
  }

  return sendSuccess(
    res,
    200,
    { service: toServiceResponse(req, service) },
    'Service updated successfully'
  );
});

export const toggleServiceActive = asyncHandler(async (req, res) => {
  const service = await toggleServiceStatus(req.params.id);
  return sendSuccess(
    res,
    200,
    { service: toServiceResponse(req, service) },
    `Service marked as ${service.isActive ? 'active' : 'inactive'}`
  );
});

export const removeService = asyncHandler(async (req, res) => {
  await deleteService(req.params.id);
  return sendSuccess(res, 200, null, 'Service deleted successfully');
});
