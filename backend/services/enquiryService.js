import Enquiry from '../models/Enquiry.js';
import ApiError from '../utils/ApiError.js';

const VALID_STATUSES = ['new', 'in-progress', 'replied', 'responded', 'closed'];

export const createEnquiry = async (data) => {
  const enquiry = await Enquiry.create(data);
  return enquiry;
};

export const getEnquiries = async (filter, options) => {
  const { page = 1, pageSize = 10, search, status, sortBy = 'createdAt', sortOrder = 'desc' } = options;

  const query = {};

  if (search) {
    query.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { subject: { $regex: search, $options: 'i' } },
      { companyName: { $regex: search, $options: 'i' } },
    ];
  }

  if (status && VALID_STATUSES.includes(status)) {
    query.status = status;
  }

  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

  const skip = (page - 1) * pageSize;

  const [data, total] = await Promise.all([
    Enquiry.find(query).sort(sort).skip(skip).limit(pageSize).lean(),
    Enquiry.countDocuments(query),
  ]);

  return { data, total, page, pageSize };
};

export const getEnquiryById = async (id) => {
  const enquiry = await Enquiry.findById(id).lean();
  if (!enquiry) {
    throw new ApiError(404, 'Enquiry not found');
  }
  return enquiry;
};

export const updateEnquiryStatus = async (id, status) => {
  if (!VALID_STATUSES.includes(status)) {
    throw new ApiError(400, 'Invalid status value');
  }

  const enquiry = await Enquiry.findByIdAndUpdate(
    id,
    { status },
    { new: true }
  ).lean();

  if (!enquiry) {
    throw new ApiError(404, 'Enquiry not found');
  }

  return enquiry;
};

export const addEnquiryNote = async (id, note) => {
  const enquiry = await Enquiry.findById(id);
  if (!enquiry) {
    throw new ApiError(404, 'Enquiry not found');
  }

  enquiry.internalNotes.push({ note });
  await enquiry.save();

  return enquiry;
};

export const deleteEnquiry = async (id) => {
  const enquiry = await Enquiry.findByIdAndDelete(id);
  if (!enquiry) {
    throw new ApiError(404, 'Enquiry not found');
  }
  return enquiry;
};
