import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Service from '../models/Service.js';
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

const VALID_SORT_FIELDS = ['createdAt', 'updatedAt', 'title', 'displayOrder'];

export const createService = async (data) => {
  const service = await Service.create(data);
  return service;
};

export const getServices = async (options) => {
  const {
    page = 1,
    pageSize = 10,
    search,
    isActive,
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

  if (search) {
    query.$text = { $search: search };
  }

  if (!VALID_SORT_FIELDS.includes(sortBy)) {
    sortBy = 'displayOrder';
  }

  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };
  const skip = (page - 1) * pageSize;

  const [data, total] = await Promise.all([
    Service.find(query).sort(sort).skip(skip).limit(pageSize).lean(),
    Service.countDocuments(query),
  ]);

  return { data, total, page, pageSize };
};

export const getServiceById = async (id, forPublic = false) => {
  const query = forPublic ? { _id: id, isActive: true } : { _id: id };
  const service = await Service.findOne(query).lean();
  if (!service) {
    throw new ApiError(404, 'Service not found');
  }
  return service;
};

export const getServiceBySlug = async (slug, forPublic = false) => {
  const query = forPublic ? { slug, isActive: true } : { slug };
  const service = await Service.findOne(query).lean();
  if (!service) {
    throw new ApiError(404, 'Service not found');
  }
  return service;
};

export const updateService = async (id, data) => {
  const { imageToDelete, ...rest } = data;

  if (rest.slug) {
    const existing = await Service.findOne({ slug: rest.slug, _id: { $ne: id } });
    if (existing) {
      throw new ApiError(400, 'A service with this slug already exists');
    }
  }

  const current = await Service.findById(id).lean();
  if (!current) {
    throw new ApiError(404, 'Service not found');
  }

  if (imageToDelete === true && current.image) {
    deleteFile(current.image.path);
  }

  const service = await Service.findByIdAndUpdate(
    id,
    { ...rest, ...(imageToDelete === true ? { image: null } : {}) },
    { new: true, runValidators: true }
  ).lean();

  if (!service) {
    throw new ApiError(404, 'Service not found');
  }

  return service;
};

export const toggleServiceStatus = async (id) => {
  const service = await Service.findById(id).lean();
  if (!service) {
    throw new ApiError(404, 'Service not found');
  }

  const updated = await Service.findByIdAndUpdate(
    id,
    { isActive: !service.isActive },
    { new: true }
  ).lean();

  return updated;
};

export const deleteService = async (id) => {
  const service = await Service.findByIdAndDelete(id);
  if (!service) {
    throw new ApiError(404, 'Service not found');
  }
  return service;
};
