// Provider side tour service.
// Manages catalog tours for a single provider, including images and featured state.
// Every query filters by the provider id so a provider can only reach their own tours.

import Tour from '../../../models/catalog/Tour.js';
import AppError from '../../../utils/AppError.js';

// Return a paginated list of tours owned by the provider.
// Supports search, destination, active and featured filters plus sorting.
// The response contains the tours and the total count.
export const getOwnTours = async (providerId, query = {}) => {
  const {
    search,
    page = 1,
    limit = 10,
    destination,
    isActive,
    isFeatured,
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = query;

  const filter = { provider: providerId };

  if (search) {
    // Match the search term against the title and description.
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }

  if (destination) filter.destination = destination;

  if (typeof isActive !== 'undefined' && isActive !== '') {
    // Accept the string values true or false as well as real booleans.
    filter.isActive = isActive === 'true' || isActive === true;
  }

  if (typeof isFeatured !== 'undefined' && isFeatured !== '') {
    filter.isFeatured = isFeatured === 'true' || isFeatured === true;
  }

  const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

  const [tours, total] = await Promise.all([
    Tour.find(filter)
      .populate('destination', 'name region')
      .populate('category', 'name')
      .sort(sort)
      .skip(skip)
      .limit(Number(limit)),
    Tour.countDocuments(filter)
  ]);

  return { tours, total };
};

// Return one tour by id while enforcing provider ownership.
// Throws an AppError when no matching tour is found.
export const getOwnTourById = async (id, providerId) => {
  const tour = await Tour.findOne({ _id: id, provider: providerId })
    .populate('destination', 'name region')
    .populate('category', 'name');

  if (!tour) throw new AppError('Tour not found', 404);

  return tour;
};

// Create a tour for the provider.
// The provider id is forced from the caller and cannot be overridden by the body.
export const createOwnTour = async (providerId, body = {}, images = []) => {
  const tourData = { ...body, images, provider: providerId };
  const tour = new Tour(tourData);
  await tour.save();

  return tour;
};

// Update a tour owned by the provider and return the populated result.
// Internal fields are stripped and images are merged when new files or kept images are sent.
// Throws an AppError when no matching tour is found.
export const updateOwnTour = async (id, providerId, body = {}, newImages = []) => {
  const updates = { ...body };

  // Internal fields must never be changed through the update payload.
  delete updates._id;
  delete updates.provider;

  // Rebuild the image list only when new files or kept images are provided.
  if (newImages.length > 0 || updates.existingImages) {
    const existingImages = updates.existingImages ? JSON.parse(updates.existingImages) : [];
    updates.images = [...existingImages, ...newImages];
  }

  // Remove the client side helper field from the payload.
  if ('existingImages' in updates) {
    delete updates.existingImages;
  }

  const updated = await Tour.findOneAndUpdate(
    { _id: id, provider: providerId },
    updates,
    { new: true, runValidators: true }
  );

  if (!updated) throw new AppError('Tour not found', 404);

  const tour = await Tour.findById(updated._id)
    .populate('destination', 'name region')
    .populate('category', 'name');

  return tour;
};

// Toggle the featured flag of a tour owned by the provider.
// Featuring a tour places it after the current highest featured order, while
// unfeaturing resets the order to zero. Returns the tour plus the new flag value.
export const toggleFeaturedTour = async (id, providerId) => {
  const tour = await Tour.findOne({ _id: id, provider: providerId }).select('isFeatured');

  if (!tour) throw new AppError('Tour not found', 404);

  const newFeaturedStatus = !tour.isFeatured;
  let featuredOrder = 0;

  // When featuring, place this tour after the highest existing featured order.
  if (newFeaturedStatus) {
    const highestFeatured = await Tour.findOne({ isFeatured: true, provider: providerId })
      .sort({ featuredOrder: -1 });
    featuredOrder = highestFeatured ? highestFeatured.featuredOrder + 1 : 1;
  }

  // Update through findOneAndUpdate so other fields stay untouched.
  const updatedTour = await Tour.findOneAndUpdate(
    { _id: id, provider: providerId },
    {
      isFeatured: newFeaturedStatus,
      featuredOrder: featuredOrder
    },
    { new: true }
  );

  const populatedTour = await Tour.findById(updatedTour._id)
    .populate('destination', 'name region images')
    .populate('category', 'name');

  return { tour: populatedTour, isFeatured: newFeaturedStatus };
};

// Delete a tour owned by the provider.
// Throws an AppError when no matching tour is found.
export const deleteOwnTour = async (id, providerId) => {
  const tour = await Tour.findOneAndDelete({ _id: id, provider: providerId });

  if (!tour) throw new AppError('Tour not found', 404);

  return tour;
};
