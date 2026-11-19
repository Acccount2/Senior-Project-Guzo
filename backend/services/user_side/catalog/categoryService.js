// services/destinations/categoryService.js
import Category from '../../../models/catalog/Category.js';
import Destination from '../../../models/catalog/Destination.js';
import AppError from '../../../utils/AppError.js';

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
