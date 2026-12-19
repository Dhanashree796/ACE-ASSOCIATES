import mongoose from 'mongoose';
import { registerModel } from './index.js';

const clientSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [150, 'Company name cannot exceed 150 characters'],
    },
    logo: {
      path: { type: String, trim: true },
      originalName: { type: String, trim: true },
    },
    website: {
      type: String,
      trim: true,
      maxlength: [200, 'Website cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    industry: {
      type: String,
      trim: true,
      maxlength: [100, 'Industry cannot exceed 100 characters'],
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

clientSchema.index({ isActive: 1, displayOrder: 1, createdAt: -1 });
clientSchema.index({ industry: 1, createdAt: -1 });
clientSchema.index({ companyName: 'text', description: 'text' });

const Client = registerModel('Client', clientSchema);

export default Client;
