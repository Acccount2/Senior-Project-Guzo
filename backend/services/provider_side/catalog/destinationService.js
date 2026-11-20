// services/provider_side/catalog/destinationService.js
import Destination from '../../../models/catalog/Destination.js';
import AppError from '../../../utils/AppError.js';

// Get all own destinations (paginated)
export const getOwnDestinations = async (providerId, query = {}) => {
  const {
    page = 1,
    limit = 20,
    category,
    region,
    search,
    isActive,
    isFeatured,
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = query;

  const filter = { provider: providerId };

  if (category) filter.categories = { $in: [category] };
  if (region) filter.region = new RegExp(region, 'i');

  if (typeof isActive !== 'undefined' && isActive !== '') {
    filter.isActive = isActive === 'true' || isActive === true;
  }

  if (typeof isFeatured !== 'undefined' && isFeatured !== '') {
    filter.isFeatured = isFeatured === 'true' || isFeatured === true;
  }

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags: { $regex: search, $options: 'i' } }
    ];
  }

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

// Get own destination by ID
export const getOwnDestinationById = async (id, providerId) => {
  const destination = await Destination.findOne({ _id: id, provider: providerId })
    .populate('categories', 'name description icon')
    .populate('location', 'address city region latitude longitude');

  if (!destination) throw new AppError('Destination not found', 404);

  return destination;
};

// Create a new destination
export const createOwnDestination = async (providerId, body = {}, images = []) => {
  const destinationData = { ...body, images, provider: providerId };
  // Parse stringified fields from FormData
  if (body.priceRange) destinationData.priceRange = JSON.parse(body.priceRange);
  if (body.features) destinationData.features = JSON.parse(body.features);

  const destination = new Destination(destinationData);
  await destination.save();

  const populatedDestination = await Destination.findById(destination._id)
    .populate('categories', 'name description icon')
    .populate('location', 'address city region latitude longitude');

  return populatedDestination;
};

// Update a destination
export const updateOwnDestination = async (id, providerId, body = {}, newImages = []) => {
  const updates = { ...body };

  // Handle existing images sent from the frontend
  const existingImages = updates.existingImages ? JSON.parse(updates.existingImages) : [];
  updates.images = [...existingImages, ...newImages];
  delete updates.existingImages; // Clean up payload

  if (updates.priceRange) updates.priceRange = JSON.parse(updates.priceRange);
  if (updates.features) updates.features = JSON.parse(updates.features);

  const destination = await Destination.findOneAndUpdate(
    { _id: id, provider: providerId },
    updates,
    { new: true, runValidators: true }
  )
    .populate('categories', 'name description icon')
    .populate('location', 'address city region latitude longitude');

  if (!destination) throw new AppError('Destination not found', 404);

  return destination;
};

// Delete a destination
export const deleteOwnDestination = async (id, providerId) => {
  const destination = await Destination.findOneAndDelete({ _id: id, provider: providerId });

  if (!destination) throw new AppError('Destination not found', 404);

  return destination;
};
