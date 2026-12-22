import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import {
  createContactMessage,
  getContactMessages,
  getContactMessageById,
  markContactRead,
  updateContactStatus,
  addContactNote,
  deleteContactMessage,
} from '../services/contactService.js';

export const submitContactMessage = asyncHandler(async (req, res) => {
  const contactMessage = await createContactMessage(req.body);
  return sendSuccess(res, 201, { contactMessage }, 'Message submitted successfully');
});

export const createContactMessageAdmin = asyncHandler(async (req, res) => {
  const contactMessage = await createContactMessage(req.body);
  return sendSuccess(res, 201, { contactMessage }, 'Contact message created successfully');
});

export const listContactMessages = asyncHandler(async (req, res) => {
  const result = await getContactMessages({}, req.query);
  return sendSuccess(res, 200, result, 'Contact messages retrieved successfully');
});

export const getContactMessage = asyncHandler(async (req, res) => {
  const contactMessage = await getContactMessageById(req.params.id);
  return sendSuccess(res, 200, { contactMessage }, 'Contact message retrieved successfully');
});

export const markContactMessageRead = asyncHandler(async (req, res) => {
  const contactMessage = await markContactRead(req.params.id);
  return sendSuccess(res, 200, { contactMessage }, 'Contact message marked as read');
});

export const changeContactMessageStatus = asyncHandler(async (req, res) => {
  const { isRead } = req.body;
  const contactMessage = await updateContactStatus(req.params.id, isRead);
  return sendSuccess(res, 200, { contactMessage }, 'Contact message status updated successfully');
});

export const addContactInternalNote = asyncHandler(async (req, res) => {
  const { note } = req.body;
  const contactMessage = await addContactNote(req.params.id, note);
  return sendSuccess(res, 200, { contactMessage }, 'Internal note added successfully');
});

export const removeContactMessage = asyncHandler(async (req, res) => {
  await deleteContactMessage(req.params.id);
  return sendSuccess(res, 200, null, 'Contact message deleted successfully');
});
