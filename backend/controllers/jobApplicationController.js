import path from 'path';
import { fileURLToPath } from 'url';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import ApiError from '../utils/ApiError.js';

import {
  createJobApplication,
  getJobApplications,
  getJobApplicationById,
  updateApplicationStatus,
  addApplicationNote,
  deleteJobApplication,
} from '../services/jobApplicationService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '..');
const UPLOADS_ROOT = path.join(BACKEND_ROOT, 'uploads');

export const submitApplication = asyncHandler(async (req, res) => {
  console.log('[careers] submit application', {
    bodyKeys: Object.keys(req.body || {}),
    applicantName: req.body?.applicantName,
    hasFile: Boolean(req.file),
    fileName: req.file?.originalname,
    mimeType: req.file?.mimetype,
    size: req.file?.size,
  });

  if (!req.file) {
    throw new ApiError(400, 'Resume file is required');
  }

  const resumePath = path.relative(BACKEND_ROOT, req.file.path);

  const application = await createJobApplication({
    ...req.body,
    resumePath,
    resumeOriginalName: req.file.originalname,
  });

  return sendSuccess(
    res,
    201,
    { application },
    'Job application submitted successfully'
  );
});

export const createApplicationAdmin = asyncHandler(async (req, res) => {
  console.log('[careers] admin create application', {
    bodyKeys: Object.keys(req.body || {}),
    applicantName: req.body?.applicantName,
    hasFile: Boolean(req.file),
    fileName: req.file?.originalname,
    mimeType: req.file?.mimetype,
    size: req.file?.size,
  });

  if (!req.file) {
    throw new ApiError(400, 'Resume file is required');
  }

  const resumePath = path.relative(BACKEND_ROOT, req.file.path);

  const application = await createJobApplication({
    ...req.body,
    resumePath,
    resumeOriginalName: req.file.originalname,
  });

  return sendSuccess(
    res,
    201,
    { application },
    'Application created successfully'
  );
});

export const listApplications = asyncHandler(async (req, res) => {
  const result = await getJobApplications({}, req.query);
  return sendSuccess(res, 200, result, 'Job applications retrieved successfully');
});

export const getApplication = asyncHandler(async (req, res) => {
  const application = await getJobApplicationById(req.params.id);
  return sendSuccess(res, 200, { application }, 'Job application retrieved successfully');
});

export const changeApplicationStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const application = await updateApplicationStatus(req.params.id, status);
  return sendSuccess(res, 200, { application }, 'Application status updated successfully');
});

export const addApplicationInternalNote = asyncHandler(async (req, res) => {
  const { note } = req.body;
  const application = await addApplicationNote(req.params.id, note);
  return sendSuccess(res, 200, { application }, 'Internal note added successfully');
});

export const removeApplication = asyncHandler(async (req, res) => {
  await deleteJobApplication(req.params.id);
  return sendSuccess(res, 200, null, 'Job application deleted successfully');
});

export const downloadResume = asyncHandler(async (req, res) => {
  const application = await getJobApplicationById(req.params.id);
  const resolvedPath = path.resolve(BACKEND_ROOT, application.resumePath);

  // Path traversal guard: resolved path must stay within the uploads root
  if (
    resolvedPath !== UPLOADS_ROOT &&
    !resolvedPath.startsWith(UPLOADS_ROOT + path.sep)
  ) {
    throw new ApiError(403, 'Invalid resume path');
  }

  return res.download(resolvedPath, application.resumeOriginalName || 'resume');
});
