// Tour service for the catalog area.
// It builds tour listings that only surface purchasable options by attaching
// the packages that still have available future departures to each tour.

import Tour from '../../../models/catalog/Tour.js';
import Package from '../../../models/catalog/Package.js';
import TourDeparture from '../../../models/catalog/TourDeparture.js';
import mongoose from 'mongoose';
import AppError from '../../../utils/AppError.js';

// Returns active tours that match the query together with their bookable packages.
// Packages are filtered by price and duration and each one keeps only its future departures.
export const getTours = async (query = {}) => {
  const { destination, minPrice, maxPrice, search, duration, category } = query;

  const filter = { isActive: true };

  if (destination && mongoose.Types.ObjectId.isValid(destination)) {
    filter.destination = destination;
  }
  if (category && mongoose.Types.ObjectId.isValid(category)) {
    filter.category = category;
  }
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } }
    ];
  }

  // Load the tours that match the initial filters
  let tours = await Tour.find(filter)
    .populate("destination", "name region images")
    .populate("category", "name")
    .lean();

  const tourIds = tours.map(t => t._id);

  // Load every package that belongs to the selected tours so they can be grouped
  const packages = await Package.find({ tour: { $in: tourIds } })
    .populate('provider', 'companyName logo')
    .lean();

  // Group the packages by their tour id for quick lookup later
  const packagesByTour = packages.reduce((acc, pkg) => {
    if (!acc[pkg.tour]) {
      acc[pkg.tour] = [];
    }
    acc[pkg.tour].push(pkg);
    return acc;
  }, {});

  // Build today at midnight so only departures from today onward are considered
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  // Attach only the packages that pass the filters and still have bookable departures
  tours = await Promise.all(tours.map(async (tour) => {
    tour.packages = packagesByTour[tour._id] || [];
    tour.packages = await Promise.all(tour.packages.map(async (pkg) => {
      // Drop packages that fall outside the requested price or duration range
      if (minPrice && pkg.price < Number(minPrice)) return null;
      if (maxPrice && pkg.price > Number(maxPrice)) return null;
      if (duration && pkg.duration !== duration) return null;

      // Keep only departures that are still open and have free slots
      const departures = await TourDeparture.find({
        package: pkg._id,
        date: { $gte: today },
        status: 'available',
        slots_available: { $gt: 0 }
      }).sort('date');

      if (departures.length > 0) {
        return { ...pkg, departures };
      } else {
        // Skip packages with no upcoming departure
        return null;
      }
    }));
    tour.packages = tour.packages.filter(pkg => pkg !== null);
    return tour;
  }));

  // Remove tours that ended up with no bookable packages
  tours = tours.filter(tour => tour.packages.length > 0);

  return tours;
};

// Returns a single tour by id with its packages and their available future departures.
// Throws an AppError when no tour matches the id.
export const getTourById = async (id) => {
  const tour = await Tour.findById(id)
    .populate("destination", "name region images")
    .populate("category", "name")
    .lean();

  if (!tour) {
    throw new AppError('Tour not found', 404);
  }

  const packages = await Package.find({ tour: tour._id })
    .populate('provider', 'companyName logo')
    .lean();

  // Build today at midnight so only upcoming departures are returned
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  tour.packages = await Promise.all(packages.map(async (pkg) => {
    const departures = await TourDeparture.find({
      package: pkg._id,
      date: { $gte: today },
      status: 'available',
      slots_available: { $gt: 0 }
    }).sort('date');
    return { ...pkg, departures };
  }));

  return tour;
};
