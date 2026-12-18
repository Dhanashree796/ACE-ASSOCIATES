import mongoose from 'mongoose';

/**
 * Central model registry for Phase 5+ Mongoose schemas.
 * Prevents duplicate model compilation in watch/reload environments.
 */
export const registerModel = (name, schema) => {
  if (mongoose.models[name]) {
    return mongoose.models[name];
  }
  return mongoose.model(name, schema);
};

export const getRegisteredModels = () => Object.keys(mongoose.models);
