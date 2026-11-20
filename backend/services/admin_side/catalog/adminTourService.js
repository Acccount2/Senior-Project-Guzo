// Admin tour service.
// Manages tour records for the admin panel such as filtered listing, featured
// ordering, creation, updates, deletion and CSV or JSON export.
import Tour from "../../../models/catalog/Tour.js";
import { Parser } from "json2csv";
import AppError from "../../../utils/AppError.js";

// Return a filtered, sorted and paginated list of tours together with the total count.
export const getAdminTours = async (query = {}) => {
  const {
    search,
    page = 1,
    limit = 10,
    destination,
    minPrice,
    maxPrice,
    difficulty,
    isActive,
    isFeatured,
    sortBy = "createdAt",
    sortOrder = "desc"
  } = query;

  const filter = {};

  // Apply a case insensitive text search on the title and description.
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } }
    ];
  }

  if (destination) filter.destination = destination;
  // Accept both string and boolean forms of the flags.
  if (typeof isActive !== "undefined" && isActive !== "") {
    filter.isActive = isActive === "true" || isActive === true;
  }
  if (typeof isFeatured !== "undefined" && isFeatured !== "") {
    filter.isFeatured = isFeatured === "true" || isFeatured === true;
  }

  // Guard the page number so the skip offset never becomes negative.
  const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
  const sort = { [sortBy]: sortOrder === "asc" ? 1 : -1 };

  // Run the list query and the count query together.
  const [tours, total] = await Promise.all([
    Tour.find(filter)
      .populate("destination", "name region")
      .populate("category", "name")
      .sort(sort)
      .skip(skip)
      .limit(Number(limit)),
    Tour.countDocuments(filter)
  ]);

  return { tours, total };
};

// Return the active featured tours ordered by their featured rank.
export const getFeaturedTours = async (query = {}) => {
  const { limit = 6 } = query;

  const featuredTours = await Tour.find({
    isFeatured: true,
    isActive: true
  })
    .select('title description images destination category rating reviewCount')
    .populate('destination', 'name region images')
    .populate('category', 'name')
    .sort({ featuredOrder: -1, createdAt: -1 })
    .limit(parseInt(limit));

  return featuredTours;
};

// Return one tour by id with its destination and category populated.
// Throws an AppError when the tour is missing.
export const getAdminTourById = async (id) => {
  const tour = await Tour.findById(id)
    .populate("destination", "name region")
    .populate("category", "name");
  if (!tour) throw new AppError("Tour not found", 404);
  return tour;
};

// Create a tour from the request body plus any uploaded images.
export const createTour = async (body = {}, images = []) => {
  const tourData = { ...body, images };
  const tour = new Tour(tourData);
  await tour.save();
  return tour;
};

// Update a tour and optionally rebuild its image list.
// Throws an AppError when the tour is missing.
export const updateAdminTour = async (id, body = {}, newImages = []) => {
  const updates = { ...body };

  // Only touch the images when new files arrive or the client sends a kept image list.
  if (newImages.length > 0 || updates.existingImages) {
    const existingImages = updates.existingImages ? JSON.parse(updates.existingImages) : [];
    updates.images = [...existingImages, ...newImages];
  }
  // Drop the helper field so it is not persisted on the document.
  if ('existingImages' in updates) {
    delete updates.existingImages;
  }

  const updated = await Tour.findByIdAndUpdate(
    id,
    updates,
    { new: true, runValidators: true }
  );

  if (!updated) throw new AppError("Tour not found", 404);

  const tour = await Tour.findById(updated._id)
    .populate("destination", "name region")
    .populate("category", "name");

  return tour;
};

// Flip the featured flag of a tour and adjust its featured order.
// Throws an AppError when the tour is missing.
export const toggleFeaturedTour = async (id) => {
  const tour = await Tour.findById(id).select('isFeatured');

  if (!tour) throw new AppError('Tour not found', 404);

  const newFeaturedStatus = !tour.isFeatured;
  let featuredOrder = 0;

  // Newly featured tours go to the end of the list while unfeatured ones reset to zero.
  if (newFeaturedStatus) {
    const highestFeatured = await Tour.findOne({ isFeatured: true })
      .sort({ featuredOrder: -1 });
    featuredOrder = highestFeatured ? highestFeatured.featuredOrder + 1 : 1;
  }

  // Update only the featured fields so other edits are not overwritten.
  const updatedTour = await Tour.findByIdAndUpdate(
    id,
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

// Persist the featured order for each tour supplied in the payload.
export const updateFeaturedOrder = async (tours = []) => {
  const updatePromises = tours.map(({ id, featuredOrder }) =>
    Tour.findByIdAndUpdate(id, { featuredOrder }, { new: true })
  );

  await Promise.all(updatePromises);
};

// Delete a tour by id.
// Throws an AppError when the tour is missing.
export const deleteAdminTour = async (id) => {
  const tour = await Tour.findByIdAndDelete(id);
  if (!tour) throw new AppError("Tour not found", 404);
  return tour;
};

// Export tours matching the supplied filters either as raw JSON or as a CSV string.
export const exportAdminTours = async (query = {}) => {
  const {
    search,
    destination,
    minPrice,
    maxPrice,
    difficulty,
    isActive,
    format = "csv"
  } = query;

  const filter = {};
  if (search) filter.$or = [{ title: { $regex: search, $options: "i" } }, { description: { $regex: search, $options: "i" } }];
  if (destination) filter.destination = destination;
  if (typeof isActive !== "undefined" && isActive !== "") filter.isActive = isActive === "true";

  const tours = await Tour.find(filter)
    .populate("destination", "name region")
    .populate("category", "name");

  if (format === "json") {
    return { format, tours };
  }

  // Flatten each tour into the flat row shape expected by the CSV writer.
  const rows = tours.map(t => ({
    id: t._id.toString(),
    title: t.title,
    destination: t.destination?.name || "",
    category: t.category?.name || "",
    isActive: t.isActive,
    isFeatured: t.isFeatured,
    createdAt: t.createdAt?.toISOString() || ""
  }));

  const parser = new Parser();
  const csv = parser.parse(rows);

  return { format, tours, csv };
};
