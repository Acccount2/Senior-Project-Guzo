// Category service for the catalog area.
// It builds the category listing enriched with live destination counts and
// resolves a single category together with the destinations it contains.

import Category from '../../../models/catalog/Category.js';
import Destination from '../../../models/catalog/Destination.js';
import AppError from '../../../utils/AppError.js';

// Returns every category sorted by name with a destination count added to each one.
// Only active destinations are counted.
export const getCategories = async () => {
  const categories = await Category.find().sort({ name: 1 });

  // Count the active destinations that reference each category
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

// Returns a single category by id with its active destinations attached.
// Destinations are ordered by rating and carry their location details.
// Throws an AppError when no category matches the given id.
export const getCategoryById = async (id) => {
  const category = await Category.findById(id);

  if (!category) {
    throw new AppError('Category not found', 404);
  }

  // Load the active destinations that belong to this category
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
