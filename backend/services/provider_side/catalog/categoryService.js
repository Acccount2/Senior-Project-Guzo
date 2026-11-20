// services/provider_side/catalog/categoryService.js
import Category from '../../../models/catalog/Category.js';
import Destination from '../../../models/catalog/Destination.js';
import AppError from '../../../utils/AppError.js';

// Get all own categories
export const getOwnCategories = async (providerId) => {
  return Category.find({ provider: providerId }).sort({ createdAt: -1 });
};

// Get own category by ID
export const getOwnCategoryById = async (id, providerId) => {
  const category = await Category.findOne({ _id: id, provider: providerId });

  if (!category) {
    throw new AppError('Category not found', 404);
  }

  return category;
};

// Create category
export const createOwnCategory = async (providerId, payload = {}) => {
  const category = new Category({ ...payload, provider: providerId });
  await category.save();

  return category;
};

// Update category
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

// Delete category
export const deleteOwnCategory = async (id, providerId) => {
  // Check if category has destinations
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
