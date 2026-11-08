// services/destinations/categoryService.js
import Category from '../../models/destinations/Category.js';
import Destination from '../../models/destinations/Destination.js';
import AppError from '../../utils/AppError.js';

// Get all categories with destination counts
export const getCategories = async () => {
  const categories = await Category.find().sort({ name: 1 });

  // Get destination count for each category
  const categoriesWithCount = await Promise.all(
    categories.map(async (category) => {
      const destinationCount = await Destination.countDocuments({
        category: category._id,
        isActive: true
      });
      return {
        ...category.toObject(),
        destinationCount
      };
    })
  );

  return categoriesWithCount;
};

// Get single category by ID with its destinations
export const getCategoryById = async (id) => {
  const category = await Category.findById(id);

  if (!category) {
    throw new AppError('Category not found', 404);
  }

  // Get destinations in this category
  const destinations = await Destination.find({
    category: id,
    isActive: true
  })
    .populate('location', 'city region')
    .sort({ ratingAvg: -1 });

  return {
    ...category.toObject(),
    destinations
  };
};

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
