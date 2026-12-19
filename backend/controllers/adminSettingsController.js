import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import {
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
} from '../services/adminSettingsService.js';

export const getAdminProfileHandler = asyncHandler(async (req, res) => {
  const profile = await getAdminProfile(req.user.id);
  return sendSuccess(res, 200, { profile }, 'Admin profile retrieved successfully');
});

export const updateAdminProfileHandler = asyncHandler(async (req, res) => {
  const profile = await updateAdminProfile(req.user.id, req.body);
  return sendSuccess(res, 200, { profile }, 'Admin profile updated successfully');
});

export const changeAdminPasswordHandler = asyncHandler(async (req, res) => {
  await changeAdminPassword(req.user.id, req.body);
  return sendSuccess(res, 200, null, 'Password changed successfully');
});
