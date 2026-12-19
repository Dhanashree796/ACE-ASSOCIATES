import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import {
  createJobOpening,
  getJobOpenings,
  getJobOpeningById,
  updateJobOpening,
  deleteJobOpening,
} from '../services/jobOpeningService.js';

export const createOpening = asyncHandler(async (req, res) => {
  const jobOpening = await createJobOpening(req.body);
  return sendSuccess(res, 201, { jobOpening }, 'Job opening created successfully');
});

export const listOpenings = asyncHandler(async (req, res) => {
  const result = await getJobOpenings({}, req.query);
  return sendSuccess(res, 200, result, 'Job openings retrieved successfully');
});

export const getOpening = asyncHandler(async (req, res) => {
  const jobOpening = await getJobOpeningById(req.params.id);
  return sendSuccess(res, 200, { jobOpening }, 'Job opening retrieved successfully');
});

export const updateOpening = asyncHandler(async (req, res) => {
  const jobOpening = await updateJobOpening(req.params.id, req.body);
  return sendSuccess(res, 200, { jobOpening }, 'Job opening updated successfully');
});

export const removeOpening = asyncHandler(async (req, res) => {
  await deleteJobOpening(req.params.id);
  return sendSuccess(res, 200, null, 'Job opening deleted successfully');
});
