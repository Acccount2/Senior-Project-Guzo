// Admin destination service.
// Handles destination management for the admin panel such as paginated listing,
// featured ordering, creation, updates, deletion and lookup by name.
import Destination from '../../../models/catalog/Destination.js';
import AppError from '../../../utils/AppError.js';

// Return a paginated destination list with optional filters, search and sorting.
// Admin callers receive all records including the inactive ones.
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

  // Translate each provided option into a Mongo query condition.
  if (category) filter.categories = { $in: [category] };
  if (region) filter.region = new RegExp(region, 'i');
  if (typeof isActive !== 'undefined' && isActive !== '') filter.isActive = isActive === 'true' || isActive === true;
  if (typeof isFeatured !== 'undefined' && isFeatured !== '') filter.isFeatured = isFeatured === 'true' || isFeatured === true;

  // Apply a case insensitive text search across the main text fields.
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

  // Convert the page and limit into a skip offset for the query.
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

// Return the active featured destinations ordered by their featured rank.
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

// Return one destination by id with its categories and location populated.
// Throws an AppError when the destination is missing.
export const getAdminDestinationById = async (id) => {
  const destination = await Destination.findById(id)
    .populate('categories', 'name description icon')
    .populate('location', 'address city region latitude longitude');

  if (!destination) throw new AppError('Destination not found', 404);

  return destination;
};

// Create a destination from the request body plus any uploaded images.
// Stringified form fields such as priceRange and features are parsed back into objects.
export const createAdminDestination = async (body = {}, images = []) => {
  const destinationData = { ...body, images };
  // FormData sends nested objects as strings so parse them before saving.
  if (body.priceRange) destinationData.priceRange = JSON.parse(body.priceRange);
  if (body.features) destinationData.features = JSON.parse(body.features);

  const destination = new Destination(destinationData);
  await destination.save();

  const populatedDestination = await Destination.findById(destination._id)
    .populate('categories', 'name description icon')
    .populate('location', 'address city region latitude longitude');

  return populatedDestination;
};

// Update a destination and rebuild its image list from the kept and newly uploaded files.
// Throws an AppError when the destination is missing.
export const updateAdminDestination = async (id, body = {}, newImages = []) => {
  const updates = { ...body };

  // Merge the images the client chose to keep with the freshly uploaded ones.
  const existingImages = updates.existingImages ? JSON.parse(updates.existingImages) : [];
  updates.images = [...existingImages, ...newImages];
  // Drop the helper field so it is not persisted on the document.
  delete updates.existingImages;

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

// Flip the featured flag of a destination and adjust its featured order.
// Throws an AppError when the destination is missing.
export const toggleFeaturedDestination = async (id) => {
  const destination = await Destination.findById(id);

  if (!destination) throw new AppError('Destination not found', 404);

  destination.isFeatured = !destination.isFeatured;

  // Newly featured items go to the end of the list while unfeatured ones reset to zero.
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

// Persist the featured order for each destination supplied in the payload.
export const updateFeaturedOrder = async (destinations = []) => {
  const updatePromises = destinations.map(({ id, featuredOrder }) =>
    Destination.findByIdAndUpdate(id, { featuredOrder }, { new: true })
  );

  await Promise.all(updatePromises);
};

// Delete a destination by id.
// Throws an AppError when the destination is missing.
export const deleteAdminDestination = async (id) => {
  const destination = await Destination.findByIdAndDelete(id);

  if (!destination) throw new AppError('Destination not found', 404);

  return destination;
};

// Return the first destination whose name matches the supplied term.
export const searchDestinationByName = async (query = {}) => {
  const { name } = query;
  return Destination.findOne({
    name: { $regex: name, $options: 'i' }
  });
};
