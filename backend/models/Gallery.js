import mongoose from 'mongoose';
import { registerModel } from './index.js';

const gallerySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Gallery title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      maxlength: [100, 'Category cannot exceed 100 characters'],
    },
    images: [
      {
        path: { type: String, trim: true },
        originalName: { type: String, trim: true },
      },
    ],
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

gallerySchema.index({ isActive: 1, displayOrder: 1, createdAt: -1 });
gallerySchema.index({ category: 1, createdAt: -1 });
gallerySchema.index({ title: 'text', description: 'text' });

const Gallery = registerModel('Gallery', gallerySchema);

export default Gallery;
