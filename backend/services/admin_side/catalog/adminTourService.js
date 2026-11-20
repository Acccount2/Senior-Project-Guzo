// services/destinations/adminTourService.js
import Tour from "../../../models/catalog/Tour.js";
import { Parser } from "json2csv"; // install json2csv: npm i json2csv
import AppError from "../../../utils/AppError.js";

// GET /api/admin/tours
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

  if (search) {
    // text search on title and description
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } }
    ];
  }

  if (destination) filter.destination = destination;
  if (typeof isActive !== "undefined" && isActive !== "") {
    // allow "true"/"false" strings or boolean
    filter.isActive = isActive === "true" || isActive === true;
  }
  if (typeof isFeatured !== "undefined" && isFeatured !== "") {
    filter.isFeatured = isFeatured === "true" || isFeatured === true;
  }

  const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
  const sort = { [sortBy]: sortOrder === "asc" ? 1 : -1 };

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

// Get featured tours
export const getFeaturedTours = async (query = {}) => {
  const { limit = 6 } = query;

  const featuredTours = await Tour.find({
    isFeatured: true,
    isActive: true
  })
    .select('title description images destination category rating reviewCount') // Explicitly select images
    .populate('destination', 'name region images')
    .populate('category', 'name')
    .sort({ featuredOrder: -1, createdAt: -1 })
    .limit(parseInt(limit));

  return featuredTours;
};

// GET /api/admin/tours/:id
export const getAdminTourById = async (id) => {
  const tour = await Tour.findById(id)
    .populate("destination", "name region")
    .populate("category", "name");
  if (!tour) throw new AppError("Tour not found", 404);
  return tour;
};

// Create tour
export const createTour = async (body = {}, images = []) => {
  const tourData = { ...body, images };
  const tour = new Tour(tourData);
  await tour.save();
  return tour;
};

// PATCH /api/admin/tours/:id (partial update)
export const updateAdminTour = async (id, body = {}, newImages = []) => {
  const updates = { ...body };

  // Only modify images if new files are uploaded or existingImages are sent
  if (newImages.length > 0 || updates.existingImages) {
    const existingImages = updates.existingImages ? JSON.parse(updates.existingImages) : [];
    updates.images = [...existingImages, ...newImages];
  }
  // Clean up the payload regardless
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

// Toggle featured status for a tour
export const toggleFeaturedTour = async (id) => {
  const tour = await Tour.findById(id).select('isFeatured'); // Only fetch what's needed

  if (!tour) throw new AppError('Tour not found', 404);

  const newFeaturedStatus = !tour.isFeatured;
  let featuredOrder = 0;

  // If featuring, set order to highest + 1, otherwise reset to 0
  if (newFeaturedStatus) {
    const highestFeatured = await Tour.findOne({ isFeatured: true })
      .sort({ featuredOrder: -1 });
    featuredOrder = highestFeatured ? highestFeatured.featuredOrder + 1 : 1;
  }

  // Use findByIdAndUpdate to prevent overwriting other fields
  const updatedTour = await Tour.findByIdAndUpdate(
    id,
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

// Update featured order for tours
export const updateFeaturedOrder = async (tours = []) => {
  const updatePromises = tours.map(({ id, featuredOrder }) =>
    Tour.findByIdAndUpdate(id, { featuredOrder }, { new: true })
  );

  await Promise.all(updatePromises);
};

// DELETE /api/admin/tours/:id
export const deleteAdminTour = async (id) => {
  const tour = await Tour.findByIdAndDelete(id);
  if (!tour) throw new AppError("Tour not found", 404);
  return tour;
};

// GET /api/admin/tours/export?format=csv (exports all tours based on filters)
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

  // CSV export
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
