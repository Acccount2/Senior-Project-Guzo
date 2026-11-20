// Destination service for the catalog area.
// It powers the destination listing with filtering, sorting and pagination,
// exposes a featured list for public pages and resolves a single destination
// together with similar places from the same categories.

import Destination from '../../../models/catalog/Destination.js';
import AppError from '../../../utils/AppError.js';

// Returns a paginated destination list built from the incoming query options.
// It supports category, region, rating and free text filters plus a configurable sort order.
export const getDestinations = async (query = {}) => {
  const {
    page = 1,
    limit = 12,
    category,
    region,
    search,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    minRating
  } = query;

  // Start from active destinations and narrow the result with the active filters
  const filter = { isActive: true };

  if (category) filter.categories = { $in: [category] };
  if (region) filter.region = new RegExp(region, 'i');
  if (minRating) filter.ratingAvg = { $gte: parseFloat(minRating) };

  // Switch to a full text search when a search term is provided
  if (search) {
    filter.$text = { $search: search };
  }

  // Translate the requested field and direction into a sort object
  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const destinations = await Destination.find(filter)
    .populate('categories', 'name description icon')
    .populate('location', 'address city region latitude longitude')
    .sort(sortOptions)
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Destination.countDocuments(filter);
  const totalPages = Math.ceil(total / parseInt(limit));

  return {
    destinations,
    pagination: {
      currentPage: parseInt(page),
      totalPages,
      totalItems: total,
      itemsPerPage: parseInt(limit),
      hasNextPage: parseInt(page) < totalPages,
      hasPrevPage: parseInt(page) > 1
    }
  };
};

// Returns the destinations flagged as featured for public display.
// Results are ordered by the featured rank and then by newest first.
export const getFeaturedDestinations = async (query = {}) => {
  const { limit = 8 } = query;

  return Destination.find({
    isFeatured: true,
    isActive: true
  })
    .populate('categories', 'name description icon')
    .populate('location', 'address city region latitude longitude')
    .sort({ featuredOrder: -1, createdAt: -1 })
    .limit(parseInt(limit));
};

// Returns a single destination by id together with similar destinations.
// Similar items share at least one category and exclude the current destination.
// Throws an AppError when no destination matches the given id.
export const getDestinationById = async (id) => {
  const destination = await Destination.findById(id)
    .populate('categories', 'name description icon')
    .populate('location', 'address city region latitude longitude');

  if (!destination) {
    throw new AppError('Destination not found', 404);
  }

  // Collect the category ids so related destinations can be found
  let categoryIds = [];
  if (Array.isArray(destination.categories)) {
    categoryIds = destination.categories.map(cat => cat._id);
  } else if (destination.categories && destination.categories._id) {
    categoryIds = [destination.categories._id];
  }
  const similarDestinations = await Destination.find({
    categories: { $in: categoryIds },
    _id: { $ne: destination._id },
    isActive: true
  })
    .populate('categories', 'name')
    .populate('location', 'city region')
    .limit(4)
    .sort({ ratingAvg: -1 });

  return {
    ...destination.toObject(),
    similarDestinations
  };
};
