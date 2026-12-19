import mongoose from 'mongoose';
import { registerModel } from './index.js';

const serviceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Service title is required'],
      trim: true,
      minlength: [3, 'Service title must be at least 3 characters'],
      maxlength: [150, 'Service title cannot exceed 150 characters'],
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: [150, 'Slug cannot exceed 150 characters'],
    },
    shortDescription: {
      type: String,
      required: [true, 'Short description is required'],
      trim: true,
      minlength: [10, 'Short description must be at least 10 characters'],
      maxlength: [500, 'Short description cannot exceed 500 characters'],
    },
    fullDescription: {
      type: String,
      trim: true,
      maxlength: [5000, 'Full description cannot exceed 5000 characters'],
    },
    benefits: [
      {
        type: String,
        trim: true,
        maxlength: [200, 'Each benefit cannot exceed 200 characters'],
      },
    ],
    process: [
      {
        step: { type: Number, min: 1 },
        title: { type: String, trim: true, maxlength: [100, 'Step title cannot exceed 100 characters'] },
        description: { type: String, trim: true, maxlength: [300, 'Step description cannot exceed 300 characters'] },
      },
    ],
    image: {
      path: { type: String, trim: true },
      originalName: { type: String, trim: true },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

serviceSchema.index({ slug: 1 }, { unique: true, sparse: true });
serviceSchema.index({ isActive: 1, displayOrder: 1, createdAt: -1 });
serviceSchema.index({ title: 'text', shortDescription: 'text' });

const Service = registerModel('Service', serviceSchema);

export default Service;
