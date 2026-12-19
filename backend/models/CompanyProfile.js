import mongoose from 'mongoose';
import { registerModel } from './index.js';

const companyProfileSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      maxlength: [150, 'Company name cannot exceed 150 characters'],
    },
    tagline: {
      type: String,
      trim: true,
      maxlength: [200, 'Tagline cannot exceed 200 characters'],
    },
    established: {
      type: String,
      trim: true,
      maxlength: [50, 'Established cannot exceed 50 characters'],
    },
    proprietor: {
      type: String,
      trim: true,
      maxlength: [100, 'Proprietor cannot exceed 100 characters'],
    },
    address: {
      type: String,
      trim: true,
      maxlength: [500, 'Address cannot exceed 500 characters'],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: [100, 'Email cannot exceed 100 characters'],
    },
    phones: [
      {
        type: String,
        trim: true,
        maxlength: [20, 'Phone cannot exceed 20 characters'],
      },
    ],
    overview: {
      type: String,
      trim: true,
      maxlength: [2000, 'Overview cannot exceed 2000 characters'],
    },
    history: {
      type: String,
      trim: true,
      maxlength: [2000, 'History cannot exceed 2000 characters'],
    },
    mission: {
      type: String,
      trim: true,
      maxlength: [1000, 'Mission cannot exceed 1000 characters'],
    },
    vision: {
      type: String,
      trim: true,
      maxlength: [1000, 'Vision cannot exceed 1000 characters'],
    },
    values: [
      {
        type: String,
        trim: true,
        maxlength: [200, 'Value cannot exceed 200 characters'],
      },
    ],
    servicesOverview: {
      type: String,
      trim: true,
      maxlength: [2000, 'Services overview cannot exceed 2000 characters'],
    },
    profilePdf: {
      path: { type: String, trim: true },
      originalName: { type: String, trim: true },
    },
    isPublic: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const CompanyProfile = registerModel('CompanyProfile', companyProfileSchema);

export default CompanyProfile;
