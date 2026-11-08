// services/destinations/tourService.js
import Tour from '../../models/destinations/Tour.js';
import Package from '../../models/destinations/Package.js';
import TourDeparture from '../../models/destinations/TourDeparture.js';
import mongoose from 'mongoose';
import AppError from '../../utils/AppError.js';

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

  // Find tours based on initial filters
  let tours = await Tour.find(filter)
    .populate("destination", "name region images")
    .populate("category", "name")
    .lean();

  const tourIds = tours.map(t => t._id);

  const packages = await Package.find({ tour: { $in: tourIds } })
      .populate('provider', 'companyName logo')
      .lean();

  const packagesByTour = packages.reduce((acc, pkg) => {
      if (!acc[pkg.tour]) {
          acc[pkg.tour] = [];
      }
      acc[pkg.tour].push(pkg);
      return acc;
  }, {});

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  // Filter packages and attach available departures
  tours = await Promise.all(tours.map(async (tour) => {
    tour.packages = packagesByTour[tour._id] || [];
    tour.packages = await Promise.all(tour.packages.map(async (pkg) => {
      // Apply price and duration filters to packages
      if (minPrice && pkg.price < Number(minPrice)) return null;
      if (maxPrice && pkg.price > Number(maxPrice)) return null;
      if (duration && pkg.duration !== duration) return null;

      const departures = await TourDeparture.find({
        package: pkg._id,
        date: { $gte: today },
        status: 'available',
        slots_available: { $gt: 0 } // Only show departures with available slots
      }).sort('date');

      if (departures.length > 0) {
        return { ...pkg, departures };
      } else {
        return null; // Package has no available future departures
      }
    }));
    tour.packages = tour.packages.filter(pkg => pkg !== null);
    return tour;
  }));

  // Filter out tours that have no available packages after filtering
  tours = tours.filter(tour => tour.packages.length > 0);

  return tours;
};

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
