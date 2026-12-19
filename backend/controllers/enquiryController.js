import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import {
  createEnquiry,
  getEnquiries,
  getEnquiryById,
  updateEnquiryStatus,
  addEnquiryNote,
  deleteEnquiry,
} from '../services/enquiryService.js';

export const submitEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await createEnquiry(req.body);
  return sendSuccess(res, 201, { enquiry }, 'Enquiry submitted successfully');
});

export const createEnquiryAdmin = asyncHandler(async (req, res) => {
  const enquiry = await createEnquiry(req.body);
  return sendSuccess(res, 201, { enquiry }, 'Enquiry created successfully');
});

export const listEnquiries = asyncHandler(async (req, res) => {
  const result = await getEnquiries({}, req.query);
  return sendSuccess(res, 200, result, 'Enquiries retrieved successfully');
});

export const getEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await getEnquiryById(req.params.id);
  return sendSuccess(res, 200, { enquiry }, 'Enquiry retrieved successfully');
});

export const changeEnquiryStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const enquiry = await updateEnquiryStatus(req.params.id, status);
  return sendSuccess(res, 200, { enquiry }, 'Enquiry status updated successfully');
});

export const addEnquiryInternalNote = asyncHandler(async (req, res) => {
  const { note } = req.body;
  const enquiry = await addEnquiryNote(req.params.id, note);
  return sendSuccess(res, 200, { enquiry }, 'Internal note added successfully');
});

export const removeEnquiry = asyncHandler(async (req, res) => {
  await deleteEnquiry(req.params.id);
  return sendSuccess(res, 200, null, 'Enquiry deleted successfully');
});
