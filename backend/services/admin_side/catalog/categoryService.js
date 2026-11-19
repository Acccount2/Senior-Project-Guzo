// services/destinations/categoryService.js
import Category from '../../../models/catalog/Category.js';
import Destination from '../../../models/catalog/Destination.js';
import AppError from '../../../utils/AppError.js';

// Create new category
export const createCategory = async (payload) => {
  const category = new Category(payload);
  await category.save();

  return category;
};

// Update category
export const updateCategory = async (id, payload) => {
  const category = await Category.findByIdAndUpdate(
    id,
    payload,
    { new: true, runValidators: true }
  );

  if (!category) {
    throw new AppError('Category not found', 404);
  }

  return category;
};

// Delete category
export const deleteCategory = async (id) => {
  // Check if category has destinations
  const destinationCount = await Destination.countDocuments({
    category: id
  });

  if (destinationCount > 0) {
    throw new AppError('Cannot delete category with existing destinations', 400);
  }

  const category = await Category.findByIdAndDelete(id);

  if (!category) {
    throw new AppError('Category not found', 404);
  }

  return category;
};
