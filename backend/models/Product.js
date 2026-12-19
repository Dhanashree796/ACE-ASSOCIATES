import mongoose from 'mongoose';
import { registerModel } from './index.js';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      minlength: [3, 'Product name must be at least 3 characters'],
      maxlength: [150, 'Product name cannot exceed 150 characters'],
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: [150, 'Slug cannot exceed 150 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      maxlength: [100, 'Category cannot exceed 100 characters'],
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
    features: [
      {
        type: String,
        trim: true,
        maxlength: [200, 'Each feature cannot exceed 200 characters'],
      },
    ],
    specifications: [
      {
        key: { type: String, trim: true, maxlength: [100, 'Specification key cannot exceed 100 characters'] },
        value: { type: String, trim: true, maxlength: [200, 'Specification value cannot exceed 200 characters'] },
      },
    ],
    images: [
      {
        path: { type: String, trim: true },
        originalName: { type: String, trim: true },
        isPrimary: { type: Boolean, default: false },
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
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

productSchema.index({ slug: 1 }, { unique: true, sparse: true });
productSchema.index({ isActive: 1, isFeatured: 1, createdAt: -1 });
productSchema.index({ category: 1, createdAt: -1 });
productSchema.index({ name: 'text', shortDescription: 'text' });

const Product = registerModel('Product', productSchema);

export default Product;
