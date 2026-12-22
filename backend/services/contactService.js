import ContactMessage from '../models/ContactMessage.js';
import ApiError from '../utils/ApiError.js';

export const createContactMessage = async (data) => {
  const contactMessage = await ContactMessage.create(data);
  return contactMessage;
};

export const getContactMessages = async (filter, options) => {
  const { page = 1, pageSize = 10, search, isRead, sortBy = 'createdAt', sortOrder = 'desc' } = options;

  const query = {};

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { subject: { $regex: search, $options: 'i' } },
    ];
  }

  if (isRead !== undefined && isRead !== '') {
    query.isRead = isRead === 'true';
  }

  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

  const skip = (page - 1) * pageSize;

  const [data, total] = await Promise.all([
    ContactMessage.find(query).sort(sort).skip(skip).limit(pageSize).lean(),
    ContactMessage.countDocuments(query),
  ]);

  return { data, total, page, pageSize };
};

export const getContactMessageById = async (id) => {
  const contactMessage = await ContactMessage.findById(id).lean();
  if (!contactMessage) {
    throw new ApiError(404, 'Contact message not found');
  }
  return contactMessage;
};

export const markContactRead = async (id) => {
  const contactMessage = await ContactMessage.findByIdAndUpdate(
    id,
    { isRead: true },
    { new: true }
  ).lean();

  if (!contactMessage) {
    throw new ApiError(404, 'Contact message not found');
  }

  return contactMessage;
};

export const updateContactStatus = async (id, isRead) => {
  const contactMessage = await ContactMessage.findByIdAndUpdate(
    id,
    { isRead: Boolean(isRead) },
    { new: true, runValidators: true }
  ).lean();

  if (!contactMessage) {
    throw new ApiError(404, 'Contact message not found');
  }

  return contactMessage;
};

export const addContactNote = async (id, note) => {
  const contactMessage = await ContactMessage.findById(id);
  if (!contactMessage) {
    throw new ApiError(404, 'Contact message not found');
  }

  contactMessage.internalNotes.push({ note });
  await contactMessage.save();

  return contactMessage;
};

export const deleteContactMessage = async (id) => {
  const contactMessage = await ContactMessage.findByIdAndDelete(id);
  if (!contactMessage) {
    throw new ApiError(404, 'Contact message not found');
  }
  return contactMessage;
};
