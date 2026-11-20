// Provider side category service.
// Handles create, read, update and delete for catalog categories owned by a provider.
// Every query includes the provider id so a provider can only touch their own categories.

import Category from '../../../models/catalog/Category.js';
import Destination from '../../../models/catalog/Destination.js';
import AppError from '../../../utils/AppError.js';

// Return all categories that belong to the provider, newest first.
export const getOwnCategories = async (providerId) => {
  return Category.find({ provider: providerId }).sort({ createdAt: -1 });
};

// Return one category by id while enforcing provider ownership.
// Throws an AppError when no matching category is found.
export const getOwnCategoryById = async (id, providerId) => {
  const category = await Category.findOne({ _id: id, provider: providerId });

  if (!category) {
    throw new AppError('Category not found', 404);
  }

  return category;
};

// Create a category for the provider.
// The provider id is forced from the caller and cannot be overridden by the payload.
export const createOwnCategory = async (providerId, payload = {}) => {
  const category = new Category({ ...payload, provider: providerId });
  await category.save();

  return category;
};

// Update a category owned by the provider.
// Throws an AppError when no matching category is found.
export const updateOwnCategory = async (id, providerId, payload = {}) => {
  const category = await Category.findOneAndUpdate(
    { _id: id, provider: providerId },
    payload,
    { new: true, runValidators: true }
  );

  if (!category) {
    throw new AppError('Category not found', 404);
  }

  return category;
};

// Delete a category owned by the provider.
// The delete is blocked while destinations still reference this category,
// and an AppError is thrown when the category does not exist.
export const deleteOwnCategory = async (id, providerId) => {
  // Block the delete when destinations still point at this category.
  const destinationCount = await Destination.countDocuments({
    category: id,
    provider: providerId
  });

  if (destinationCount > 0) {
    throw new AppError('Cannot delete category with existing destinations', 400);
  }

  const category = await Category.findOneAndDelete({ _id: id, provider: providerId });

  if (!category) {
    throw new AppError('Category not found', 404);
  }

  return category;
};
