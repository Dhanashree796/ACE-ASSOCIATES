import mongoose from 'mongoose';
import { registerModel } from './index.js';

const jobOpeningSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      minlength: [3, 'Job title must be at least 3 characters'],
      maxlength: [150, 'Job title cannot exceed 150 characters'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
      maxlength: [100, 'Department cannot exceed 100 characters'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters'],
    },
    type: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Contract', 'Internship'],
      default: 'Full-time',
    },
    summary: {
      type: String,
      required: [true, 'Summary is required'],
      trim: true,
      minlength: [10, 'Summary must be at least 10 characters'],
      maxlength: [500, 'Summary cannot exceed 500 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    responsibilities: [
      {
        type: String,
        trim: true,
        maxlength: [200, 'Each responsibility cannot exceed 200 characters'],
      },
    ],
    requirements: [
      {
        type: String,
        trim: true,
        maxlength: [200, 'Each requirement cannot exceed 200 characters'],
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    deadline: {
      type: Date,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

jobOpeningSchema.index({ isActive: 1, createdAt: -1 });
jobOpeningSchema.index({ title: 1 });

const JobOpening = registerModel('JobOpening', jobOpeningSchema);

export default JobOpening;
