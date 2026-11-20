// services/provider_side/catalog/tourService.js
import Tour from '../../../models/catalog/Tour.js';
import AppError from '../../../utils/AppError.js';

// GET own tours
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
    // text search on title and description
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }

  if (destination) filter.destination = destination;
  if (typeof isActive !== 'undefined' && isActive !== '') {
    // allow "true"/"false" strings or boolean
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

// GET own tour by ID
export const getOwnTourById = async (id, providerId) => {
  const tour = await Tour.findOne({ _id: id, provider: providerId })
    .populate('destination', 'name region')
    .populate('category', 'name');
  if (!tour) throw new AppError('Tour not found', 404);
  return tour;
};

// Create tour
export const createOwnTour = async (providerId, body = {}, images = []) => {
  const tourData = { ...body, images, provider: providerId };
  const tour = new Tour(tourData);
  await tour.save();
  return tour;
};

// Update tour
export const updateOwnTour = async (id, providerId, body = {}, newImages = []) => {
  const updates = { ...body };

  // Never allow internal fields to be modified through the update payload
  delete updates._id;
  delete updates.provider;

  // Only modify images if new files are uploaded or existingImages are sent
  if (newImages.length > 0 || updates.existingImages) {
    const existingImages = updates.existingImages ? JSON.parse(updates.existingImages) : [];
    updates.images = [...existingImages, ...newImages];
  }
  // Clean up the payload regardless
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

// Toggle featured status for a tour
export const toggleFeaturedTour = async (id, providerId) => {
  const tour = await Tour.findOne({ _id: id, provider: providerId }).select('isFeatured');

  if (!tour) throw new AppError('Tour not found', 404);

  const newFeaturedStatus = !tour.isFeatured;
  let featuredOrder = 0;

  // If featuring, set order to highest + 1, otherwise reset to 0
  if (newFeaturedStatus) {
    const highestFeatured = await Tour.findOne({ isFeatured: true, provider: providerId })
      .sort({ featuredOrder: -1 });
    featuredOrder = highestFeatured ? highestFeatured.featuredOrder + 1 : 1;
  }

  // Use findOneAndUpdate to prevent overwriting other fields
  const updatedTour = await Tour.findOneAndUpdate(
    { _id: id, provider: providerId },
    {
      isFeatured: newFeaturedStatus,
      featuredOrder: featuredOrder
    },
    { new: true } // Return the updated document
  );

  const populatedTour = await Tour.findById(updatedTour._id)
    .populate('destination', 'name region images')
    .populate('category', 'name');

  return { tour: populatedTour, isFeatured: newFeaturedStatus };
};

// Delete tour
export const deleteOwnTour = async (id, providerId) => {
  const tour = await Tour.findOneAndDelete({ _id: id, provider: providerId });
  if (!tour) throw new AppError('Tour not found', 404);
  return tour;
};
