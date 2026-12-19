import JobApplication from '../models/JobApplication.js';
import ApiError from '../utils/ApiError.js';

const VALID_STATUSES = ['new', 'reviewing', 'shortlisted', 'rejected', 'hired'];

export const createJobApplication = async (data) => {
  const application = await JobApplication.create(data);
  return application;
};

export const getJobApplications = async (filter, options) => {
  const {
    page = 1,
    pageSize = 10,
    search,
    status,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = options;

  const query = {};

  if (search) {
    query.$or = [
      { applicantName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { position: { $regex: search, $options: 'i' } },
    ];
  }

  if (status && VALID_STATUSES.includes(status)) {
    query.status = status;
  }

  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };
  const skip = (page - 1) * pageSize;

  const [data, total] = await Promise.all([
    JobApplication.find(query).sort(sort).skip(skip).limit(pageSize).lean(),
    JobApplication.countDocuments(query),
  ]);

  return { data, total, page, pageSize };
};

export const getJobApplicationById = async (id) => {
  const application = await JobApplication.findById(id).lean();
  if (!application) {
    throw new ApiError(404, 'Job application not found');
  }
  return application;
};

export const updateApplicationStatus = async (id, status) => {
  if (!VALID_STATUSES.includes(status)) {
    throw new ApiError(400, 'Invalid status value');
  }

  const application = await JobApplication.findByIdAndUpdate(
    id,
    { status },
    { new: true }
  ).lean();

  if (!application) {
    throw new ApiError(404, 'Job application not found');
  }

  return application;
};

export const addApplicationNote = async (id, note) => {
  const application = await JobApplication.findById(id);
  if (!application) {
    throw new ApiError(404, 'Job application not found');
  }

  application.internalNotes.push({ note });
  await application.save();

  return application;
};

export const deleteJobApplication = async (id) => {
  const application = await JobApplication.findByIdAndDelete(id);
  if (!application) {
    throw new ApiError(404, 'Job application not found');
  }
  return application;
};
