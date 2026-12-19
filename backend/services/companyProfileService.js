import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import CompanyProfile from '../models/CompanyProfile.js';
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

export const getCompanyProfile = async () => {
  const profile = await CompanyProfile.findOne().lean();
  if (!profile) {
    return null;
  }
  return profile;
};

export const updateCompanyProfile = async (data) => {
  const { pdfToDelete, ...rest } = data;

  const current = await CompanyProfile.findOne().lean();
  if (!current) {
    const created = await CompanyProfile.create(rest);
    return created;
  }

  if (pdfToDelete === true && current.profilePdf) {
    deleteFile(current.profilePdf.path);
  }

  const profile = await CompanyProfile.findOneAndUpdate(
    {},
    { ...rest, ...(pdfToDelete === true ? { profilePdf: null } : {}) },
    { new: true, runValidators: true, upsert: true }
  ).lean();

  return profile;
};

export const replaceCompanyProfilePdf = async (profileId, pdfData) => {
  const current = await CompanyProfile.findById(profileId).lean();
  if (!current) {
    throw new ApiError(404, 'Company profile not found');
  }

  if (current.profilePdf) {
    deleteFile(current.profilePdf.path);
  }

  const profile = await CompanyProfile.findByIdAndUpdate(
    profileId,
    { profilePdf: pdfData },
    { new: true }
  ).lean();

  if (!profile) {
    throw new ApiError(404, 'Company profile not found');
  }

  return profile;
};
