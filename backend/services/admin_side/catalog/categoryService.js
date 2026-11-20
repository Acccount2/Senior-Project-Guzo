// Category service.
// Handles creation, update and deletion of destination categories with a
// safety check that blocks deleting a category still used by destinations.
import Category from '../../../models/catalog/Category.js';
import Destination from '../../../models/catalog/Destination.js';
import AppError from '../../../utils/AppError.js';

// Create a category from the supplied payload and return the saved document.
export const createCategory = async (payload) => {
  const category = new Category(payload);
  await category.save();

  return category;
};

// Update a category by id and return the updated document.
// Throws an AppError when the category is missing.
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

// Delete a category by id after confirming no destination still references it.
// Throws an AppError when the category is in use or missing.
export const deleteCategory = async (id) => {
  // Block the delete while linked destinations exist.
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
