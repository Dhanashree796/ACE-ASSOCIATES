import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import ApiError from '../utils/ApiError.js';
import CompanyProfile from '../models/CompanyProfile.js';
import {
  getCompanyProfile,
  updateCompanyProfile,
} from '../services/companyProfileService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '..');

const toPdfUrl = (req, pdf) => {
  if (!pdf || !pdf.path) return null;
  const normalized = pdf.path.replace(/\\/g, '/');
  return `${req.protocol}://${req.get('host')}/${normalized}`;
};

const toCompanyProfileResponse = (req, profile) => {
  if (!profile) return null;
  return {
    ...profile,
    profilePdf: profile.profilePdf
      ? { ...profile.profilePdf, url: toPdfUrl(req, profile.profilePdf) }
      : null,
  };
};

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

export const getCompanyProfilePublic = asyncHandler(async (req, res) => {
  const profile = await getCompanyProfile();
  if (!profile) {
    return sendSuccess(res, 200, null, 'No company profile found');
  }
  return sendSuccess(
    res,
    200,
    { profile: toCompanyProfileResponse(req, profile) },
    'Company profile retrieved successfully'
  );
});

export const getCompanyProfileAdmin = asyncHandler(async (req, res) => {
  const profile = await getCompanyProfile();
  if (!profile) {
    return sendSuccess(res, 200, null, 'No company profile found');
  }
  return sendSuccess(
    res,
    200,
    { profile: toCompanyProfileResponse(req, profile) },
    'Company profile retrieved successfully'
  );
});

export const updateCompanyProfileAdmin = asyncHandler(async (req, res) => {
  let pdfToDelete = false;
  if (req.body.pdfToDelete === 'true' || req.body.pdfToDelete === true) {
    pdfToDelete = true;
  }

  const profile = await updateCompanyProfile({
    ...req.body,
    pdfToDelete,
  });

  return sendSuccess(
    res,
    200,
    { profile: toCompanyProfileResponse(req, profile) },
    'Company profile updated successfully'
  );
});

export const uploadCompanyProfilePdf = asyncHandler(async (req, res) => {
  const profile = await getCompanyProfile();
  if (!profile) {
    throw new ApiError(404, 'Company profile not found');
  }

  if (!req.file) {
    throw new ApiError(400, 'No PDF file provided');
  }

  if (profile.profilePdf) {
    deleteFile(profile.profilePdf.path);
  }

  const pdf = {
    path: path.relative(BACKEND_ROOT, req.file.path).replace(/\\/g, '/'),
    originalName: req.file.originalname,
  };

  const updated = await CompanyProfile.findByIdAndUpdate(
    profile._id,
    { profilePdf: pdf },
    { new: true }
  ).lean();

  if (!updated) {
    throw new ApiError(404, 'Company profile not found');
  }

  return sendSuccess(
    res,
    200,
    { profile: toCompanyProfileResponse(req, updated) },
    'Company profile PDF uploaded successfully'
  );
});

export const downloadCompanyProfilePdf = asyncHandler(async (req, res) => {
  const profile = await getCompanyProfile();
  if (!profile || !profile.profilePdf) {
    throw new ApiError(404, 'Company profile PDF not found');
  }

  const filePath = path.resolve(BACKEND_ROOT, profile.profilePdf.path);

  if (
    !filePath.startsWith(path.join(BACKEND_ROOT, 'uploads') + path.sep) ||
    !fs.existsSync(filePath)
  ) {
    throw new ApiError(404, 'Company profile PDF not found');
  }

  return res.download(filePath, profile.profilePdf.originalName || 'company-profile.pdf');
});
