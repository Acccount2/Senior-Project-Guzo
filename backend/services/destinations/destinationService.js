// services/destinations/destinationService.js
import Destination from '../../models/destinations/Destination.js';
import AppError from '../../utils/AppError.js';

// Build filter/sort/pagination for the destination listing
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

  // Build filter object
  const filter = { isActive: true };

  if (category) filter.categories = { $in: [category] };
  if (region) filter.region = new RegExp(region, 'i');
  if (minRating) filter.ratingAvg = { $gte: parseFloat(minRating) };

  // Text search
  if (search) {
    filter.$text = { $search: search };
  }

  // Sort options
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

// Featured destinations (public)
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

// Fetch one destination plus similar destinations from the same categories
export const getDestinationById = async (id) => {
  const destination = await Destination.findById(id)
    .populate('categories', 'name description icon')
    .populate('location', 'address city region latitude longitude');

  if (!destination) {
    throw new AppError('Destination not found', 404);
  }

  // Get similar destinations (same category, different destination)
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

// Create a destination and return it with populated relations
export const createDestination = async (payload) => {
  const destination = new Destination(payload);
  await destination.save();

  const populatedDestination = await Destination.findById(destination._id)
    .populate('categories', 'name description icon')
    .populate('location', 'address city region latitude longitude');

  return populatedDestination;
};

// Update a destination
export const updateDestination = async (id, payload) => {
  const destination = await Destination.findByIdAndUpdate(
    id,
    payload,
    { new: true, runValidators: true }
  )
    .populate('categories', 'name description icon')
    .populate('location', 'address city region latitude longitude');

  if (!destination) {
    throw new AppError('Destination not found', 404);
  }

  return destination;
};

// Delete a destination
export const deleteDestination = async (id) => {
  const destination = await Destination.findByIdAndDelete(id);

  if (!destination) {
    throw new AppError('Destination not found', 404);
  }

  return destination;
};
