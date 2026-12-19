import JobOpening from '../models/JobOpening.js';
import ApiError from '../utils/ApiError.js';

const VALID_STATUSES = ['new', 'reviewing', 'shortlisted', 'rejected', 'hired'];

export const createJobOpening = async (data) => {
  const jobOpening = await JobOpening.create(data);
  return jobOpening;
};

export const getJobOpenings = async (filter, options) => {
  const {
    page = 1,
    pageSize = 10,
    search,
    isActive,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = options;

  const query = {};

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { department: { $regex: search, $options: 'i' } },
      { location: { $regex: search, $options: 'i' } },
      { summary: { $regex: search, $options: 'i' } },
    ];
  }

  if (isActive !== undefined && isActive !== '') {
    query.isActive = isActive === 'true';
  }

  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };
  const skip = (page - 1) * pageSize;

  const [data, total] = await Promise.all([
    JobOpening.find(query).sort(sort).skip(skip).limit(pageSize).lean(),
    JobOpening.countDocuments(query),
  ]);

  return { data, total, page, pageSize };
};

export const getJobOpeningById = async (id) => {
  const jobOpening = await JobOpening.findById(id).lean();
  if (!jobOpening) {
    throw new ApiError(404, 'Job opening not found');
  }
  return jobOpening;
};

export const updateJobOpening = async (id, data) => {
  const jobOpening = await JobOpening.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).lean();

  if (!jobOpening) {
    throw new ApiError(404, 'Job opening not found');
  }

  return jobOpening;
};

export const deleteJobOpening = async (id) => {
  const jobOpening = await JobOpening.findByIdAndDelete(id);
  if (!jobOpening) {
    throw new ApiError(404, 'Job opening not found');
  }
  return jobOpening;
};
