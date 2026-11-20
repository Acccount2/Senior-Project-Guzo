// services/destinations/adminDestinationsService.js
import Destination from '../../../models/catalog/Destination.js';
import AppError from '../../../utils/AppError.js';

// Get all destinations (admin sees all, including inactive)
export const getAdminDestinations = async (query = {}) => {
  const {
    page = 1,
    limit = 20,
    category,
    region,
    search,
    isActive,
    isFeatured,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    minPrice,
    maxPrice,
    minRating
  } = query;

  const filter = {};

  if (category) filter.categories = { $in: [category] };
  if (region) filter.region = new RegExp(region, 'i');
  if (typeof isActive !== 'undefined' && isActive !== '') filter.isActive = isActive === 'true' || isActive === true;
  if (typeof isFeatured !== 'undefined' && isFeatured !== '') filter.isFeatured = isFeatured === 'true' || isFeatured === true;

  if (search) {
    const regex = new RegExp(search, 'i');
    filter.$or = [
      { name: regex },
      { description: regex },
      { shortDescription: regex },
      { tags: { $in: [regex] } }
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

// Get featured destinations
export const getFeaturedDestinations = async (query = {}) => {
  const { limit = 6 } = query;

  const featuredDestinations = await Destination.find({
    isFeatured: true,
    isActive: true
  })
    .populate('categories', 'name description icon')
    .populate('location', 'address city region latitude longitude')
    .sort({ featuredOrder: -1, createdAt: -1 })
    .limit(parseInt(limit));

  return featuredDestinations;
};

// Get single destination by ID (admin)
export const getAdminDestinationById = async (id) => {
  const destination = await Destination.findById(id)
    .populate('categories', 'name description icon')
    .populate('location', 'address city region latitude longitude');

  if (!destination) throw new AppError('Destination not found', 404);

  return destination;
};

// Create a new destination (admin/provider)
export const createAdminDestination = async (body = {}, images = []) => {
  const destinationData = { ...body, images };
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

// Update a destination (admin/provider)
export const updateAdminDestination = async (id, body = {}, newImages = []) => {
  const updates = { ...body };

  // Handle existing images sent from the frontend
  const existingImages = updates.existingImages ? JSON.parse(updates.existingImages) : [];
  updates.images = [...existingImages, ...newImages];
  delete updates.existingImages; // Clean up payload

  if (updates.priceRange) updates.priceRange = JSON.parse(updates.priceRange);
  if (updates.features) updates.features = JSON.parse(updates.features);

  const destination = await Destination.findByIdAndUpdate(
    id,
    updates,
    { new: true, runValidators: true }
  )
    .populate('categories', 'name description icon')
    .populate('location', 'address city region latitude longitude');

  if (!destination) throw new AppError('Destination not found', 404);

  return destination;
};

// Toggle featured status
export const toggleFeaturedDestination = async (id) => {
  const destination = await Destination.findById(id);

  if (!destination) throw new AppError('Destination not found', 404);

  // Toggle featured status
  destination.isFeatured = !destination.isFeatured;

  // If featuring, set order to highest + 1, otherwise reset to 0
  if (destination.isFeatured) {
    const highestFeatured = await Destination.findOne({ isFeatured: true })
      .sort({ featuredOrder: -1 });
    destination.featuredOrder = highestFeatured ? highestFeatured.featuredOrder + 1 : 1;
  } else {
    destination.featuredOrder = 0;
  }

  await destination.save();

  const populatedDestination = await Destination.findById(destination._id)
    .populate('categories', 'name description icon')
    .populate('location', 'address city region latitude longitude');

  return { destination: populatedDestination, isFeatured: destination.isFeatured };
};

// Update featured order
export const updateFeaturedOrder = async (destinations = []) => {
  const updatePromises = destinations.map(({ id, featuredOrder }) =>
    Destination.findByIdAndUpdate(id, { featuredOrder }, { new: true })
  );

  await Promise.all(updatePromises);
};

// Delete a destination (admin/provider)
export const deleteAdminDestination = async (id) => {
  const destination = await Destination.findByIdAndDelete(id);

  if (!destination) throw new AppError('Destination not found', 404);

  return destination;
};

// Search destination by name
export const searchDestinationByName = async (query = {}) => {
  const { name } = query;
  return Destination.findOne({
    name: { $regex: name, $options: 'i' }
  });
};
