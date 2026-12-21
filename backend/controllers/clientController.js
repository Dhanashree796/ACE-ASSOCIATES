import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import {
  createClient,
  getClients,
  getClientById,
  updateClient,
  toggleClientStatus,
  deleteClient,
  getClientIndustries,
} from '../services/clientService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '..');

const toImageUrl = (req, image) => {
  if (!image || !image.path) return null;
  const normalized = image.path.replace(/\\/g, '/');
  return `${req.protocol}://${req.get('host')}/${normalized}`;
};

const toClientResponse = (req, client) => {
  if (!client) return null;
  const doc = client.toObject ? client.toObject() : client;
  return {
    ...doc,
    logo: doc.logo ? { ...doc.logo, url: toImageUrl(req, doc.logo) } : null,
  };
};

export const listClients = asyncHandler(async (req, res) => {
  const result = await getClients({ ...req.query, forPublic: true });
  const data = result.data.map((c) => toClientResponse(req, c));
  return sendSuccess(res, 200, { ...result, data }, 'Clients retrieved successfully');
});

export const getClient = asyncHandler(async (req, res) => {
  const client = await getClientById(req.params.id, true);
  return sendSuccess(
    res,
    200,
    { client: toClientResponse(req, client) },
    'Client retrieved successfully'
  );
});

export const listClientIndustries = asyncHandler(async (req, res) => {
  const industries = await getClientIndustries();
  return sendSuccess(
    res,
    200,
    { industries },
    'Client industries retrieved successfully'
  );
});

export const createClientAdmin = asyncHandler(async (req, res) => {
  let logo = null;
  if (req.file) {
    logo = {
      path: path.relative(BACKEND_ROOT, req.file.path).replace(/\\/g, '/'),
      originalName: req.file.originalname,
    };
  }

  const client = await createClient({
    ...req.body,
    logo,
  });

  return sendSuccess(
    res,
    201,
    { client: toClientResponse(req, client) },
    'Client created successfully'
  );
});

export const updateClientAdmin = asyncHandler(async (req, res) => {
  const updateData = { ...req.body };

  let logoToDelete = false;
  if (updateData.logoToDelete === 'true' || updateData.logoToDelete === true) {
    logoToDelete = true;
  }

  const client = await updateClient(req.params.id, {
    ...updateData,
    logoToDelete,
  });

  if (req.file) {
    const current = await Client.findById(req.params.id).lean();
    if (current?.logo) {
      const resolved = path.resolve(BACKEND_ROOT, current.logo.path);
      if (
        resolved.startsWith(path.join(BACKEND_ROOT, 'uploads') + path.sep) &&
        fs.existsSync(resolved)
      ) {
        fs.unlinkSync(resolved);
      }
    }
    const logo = {
      path: path.relative(BACKEND_ROOT, req.file.path).replace(/\\/g, '/'),
      originalName: req.file.originalname,
    };
    const updated = await Client.findByIdAndUpdate(
      req.params.id,
      { logo },
      { new: true }
    ).lean();
    client.logo = (updated && updated.logo) || logo;
  }

  return sendSuccess(
    res,
    200,
    { client: toClientResponse(req, client) },
    'Client updated successfully'
  );
});

export const toggleClientAdmin = asyncHandler(async (req, res) => {
  const client = await toggleClientStatus(req.params.id);
  return sendSuccess(
    res,
    200,
    { client: toClientResponse(req, client) },
    `Client marked as ${client.isActive ? 'active' : 'inactive'}`
  );
});

export const removeClient = asyncHandler(async (req, res) => {
  await deleteClient(req.params.id);
  return sendSuccess(res, 200, null, 'Client deleted successfully');
});
