import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Client from '../models/Client.js';
import ApiError from '../utils/ApiError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '..');

const VALID_SORT_FIELDS = ['createdAt', 'updatedAt', 'companyName', 'industry', 'displayOrder'];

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

export const createClient = async (data) => {
  const client = await Client.create(data);
  return client;
};

export const getClients = async (options) => {
  const {
    page = 1,
    pageSize = 10,
    search,
    industry,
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

  if (industry) {
    query.industry = industry;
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
    Client.find(query).sort(sort).skip(skip).limit(pageSize).lean(),
    Client.countDocuments(query),
  ]);

  return { data, total, page, pageSize };
};

export const getClientById = async (id, forPublic = false) => {
  const query = forPublic ? { _id: id, isActive: true } : { _id: id };
  const client = await Client.findOne(query).lean();
  if (!client) {
    throw new ApiError(404, 'Client not found');
  }
  return client;
};

export const updateClient = async (id, data) => {
  const { logoToDelete, ...rest } = data;

  if (rest.slug) {
    const existing = await Client.findOne({ slug: rest.slug, _id: { $ne: id } });
    if (existing) {
      throw new ApiError(400, 'A client with this slug already exists');
    }
  }

  const current = await Client.findById(id).lean();
  if (!current) {
    throw new ApiError(404, 'Client not found');
  }

  if (logoToDelete === true && current.logo) {
    deleteFile(current.logo.path);
  }

  const client = await Client.findByIdAndUpdate(
    id,
    { ...rest, ...(logoToDelete === true ? { logo: null } : {}) },
    { new: true, runValidators: true }
  ).lean();

  if (!client) {
    throw new ApiError(404, 'Client not found');
  }

  return client;
};

export const toggleClientStatus = async (id) => {
  const client = await Client.findById(id).lean();
  if (!client) {
    throw new ApiError(404, 'Client not found');
  }

  const updated = await Client.findByIdAndUpdate(
    id,
    { isActive: !client.isActive },
    { new: true }
  ).lean();

  return updated;
};

export const deleteClient = async (id) => {
  const client = await Client.findById(id).lean();
  if (!client) {
    throw new ApiError(404, 'Client not found');
  }

  if (client.logo) {
    deleteFile(client.logo.path);
  }

  await Client.findByIdAndDelete(id);
  return client;
};

export const getClientIndustries = async () => {
  const industries = await Client.distinct('industry');
  return industries.sort();
};
