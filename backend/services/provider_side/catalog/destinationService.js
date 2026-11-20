// Provider side destination service.
// Builds, reads, updates and deletes catalog destinations owned by a provider.
// All queries filter by the provider id so a provider can only reach their own destinations.

import Destination from '../../../models/catalog/Destination.js';
import AppError from '../../../utils/AppError.js';

// Return a paginated list of destinations owned by the provider.
// Supports filters for category, region, search text, active flag, featured flag and sorting.
// The response contains the destinations plus pagination metadata.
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

  // The ownership filter is always applied before any optional filter.
  const filter = { provider: providerId };

  if (category) filter.categories = { $in: [category] };
  if (region) filter.region = new RegExp(region, 'i');

  if (typeof isActive !== 'undefined' && isActive !== '') {
    filter.isActive = isActive === 'true' || isActive === true;
  }

  if (typeof isFeatured !== 'undefined' && isFeatured !== '') {
    filter.isFeatured = isFeatured === 'true' || isFeatured === true;
  }

  // Search across name, description and tags when a term is provided.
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

// Return one destination by id while enforcing provider ownership.
// Throws an AppError when no matching destination is found.
export const getOwnDestinationById = async (id, providerId) => {
  const destination = await Destination.findOne({ _id: id, provider: providerId })
    .populate('categories', 'name description icon')
    .populate('location', 'address city region latitude longitude');

  if (!destination) throw new AppError('Destination not found', 404);

  return destination;
};

// Create a destination for the provider and return it with populated relations.
// The provider id is forced from the caller and cannot be overridden by the body.
export const createOwnDestination = async (providerId, body = {}, images = []) => {
  const destinationData = { ...body, images, provider: providerId };

  // FormData sends complex fields as JSON strings, so parse them before saving.
  if (body.priceRange) destinationData.priceRange = JSON.parse(body.priceRange);
  if (body.features) destinationData.features = JSON.parse(body.features);

  const destination = new Destination(destinationData);
  await destination.save();

  const populatedDestination = await Destination.findById(destination._id)
    .populate('categories', 'name description icon')
    .populate('location', 'address city region latitude longitude');

  return populatedDestination;
};

// Update a destination owned by the provider and return the populated document.
// Kept images arrive as a JSON string and are merged with any newly uploaded images.
// Throws an AppError when no matching destination is found.
export const updateOwnDestination = async (id, providerId, body = {}, newImages = []) => {
  const updates = { ...body };

  // Merge the images kept on the client with the newly uploaded files.
  const existingImages = updates.existingImages ? JSON.parse(updates.existingImages) : [];
  updates.images = [...existingImages, ...newImages];
  delete updates.existingImages;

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

// Delete a destination owned by the provider.
// Throws an AppError when no matching destination is found.
export const deleteOwnDestination = async (id, providerId) => {
  const destination = await Destination.findOneAndDelete({ _id: id, provider: providerId });

  if (!destination) throw new AppError('Destination not found', 404);

  return destination;
};
