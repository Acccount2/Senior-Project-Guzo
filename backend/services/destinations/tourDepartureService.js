// services/destinations/tourDepartureService.js
import TourDeparture from '../../models/destinations/TourDeparture.js';
import Package from '../../models/destinations/Package.js';
import AppError from '../../utils/AppError.js';

// @desc    Get all departures (admin)
export const getAllDepartures = async (query = {}) => {
  const {
    page = 1,
    limit = 10,
    package: packageId,
    tour: tourId,
    status,
    startDate,
    endDate,
    sortBy = 'date',
    sortOrder = 'asc'
  } = query;

  const filter = {};

  if (packageId) filter.package = packageId;
  if (tourId) filter.tour = tourId;
  if (status) filter.status = status;
  if (startDate) filter.date = { ...filter.date, $gte: new Date(startDate) };
  if (endDate) filter.date = { ...filter.date, $lte: new Date(endDate) };

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

  const [departures, total] = await Promise.all([
    TourDeparture.find(filter)
      .populate('package', 'name price duration provider')
      .populate('tour', 'title destination')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit)),
    TourDeparture.countDocuments(filter)
  ]);

  return {
    departures,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / parseInt(limit))
  };
};

// @desc    Get all departures for a package
export const getDeparturesByPackage = async (packageId, query = {}) => {
  if (!packageId) {
    throw new AppError('Package ID is required', 400);
  }

  const { startDate, endDate, status = 'available' } = query;

  const filter = { package: packageId };

  if (status) filter.status = status;
  if (startDate) filter.date = { ...filter.date, $gte: new Date(startDate) };
  if (endDate) filter.date = { ...filter.date, $lte: new Date(endDate) };

  const departures = await TourDeparture.find(filter)
    .populate('package', 'name price duration')
    .populate('tour', 'title destination')
    .sort({ date: 1 });

  return departures;
};

// @desc    Get all departures for a tour
export const getDeparturesByTour = async (tourId, query = {}) => {
  if (!tourId) {
    throw new AppError('Tour ID is required', 400);
  }

  const { startDate, endDate, status = 'available' } = query;

  const filter = { tour: tourId };

  if (status) filter.status = status;
  if (startDate) filter.date = { ...filter.date, $gte: new Date(startDate) };
  if (endDate) filter.date = { ...filter.date, $lte: new Date(endDate) };

  const departures = await TourDeparture.find(filter)
    .populate('package', 'name price duration provider')
    .populate('tour', 'title destination')
    .sort({ date: 1 });

  return departures;
};

// Get a single TourDeparture by ID, populated with package and tour details
export const getDepartureById = async (id) => {
  const departure = await TourDeparture.findById(id)
    .populate({
      path: 'package',
      populate: {
        path: 'tour',
        select: 'title images destination description category rating reviewCount provider' // Use title and description
      }
    })
    .populate('tour', 'title images destination description category rating reviewCount provider'); // Populate top-level tour as well

  if (!departure) {
    throw new AppError("Tour departure not found.", 404);
  }

  return departure;
};

// @desc    Create a new departure
export const createDeparture = async (payload) => {
  const { package: packageId, date, slots_available } = payload;

  // Check if package exists
  const packageExists = await Package.findById(packageId);
  if (!packageExists) {
    throw new AppError('Package not found', 404);
  }

  // Check if departure already exists for this package on this date
  const existingDeparture = await TourDeparture.findOne({
    package: packageId,
    date: new Date(date)
  });

  if (existingDeparture) {
    throw new AppError('Departure already exists for this package on this date', 400);
  }

  const departure = new TourDeparture({
    package: packageId,
    tour: packageExists.tour,
    date: new Date(date),
    slots_available: slots_available || packageExists.maxGroupSize,
    status: 'available'
  });

  await departure.save();

  const populatedDeparture = await TourDeparture.findById(departure._id)
    .populate('package', 'name price duration')
    .populate('tour', 'title destination');

  return populatedDeparture;
};

// @desc    Update a departure
export const updateDeparture = async (id, updates) => {
  const departure = await TourDeparture.findByIdAndUpdate(
    id,
    updates,
    { new: true, runValidators: true }
  )
    .populate('package', 'name price duration')
    .populate('tour', 'title destination');

  if (!departure) {
    throw new AppError('Departure not found', 404);
  }

  return departure;
};

// @desc    Delete a departure
export const deleteDeparture = async (id) => {
  const departure = await TourDeparture.findByIdAndDelete(id);

  if (!departure) {
    throw new AppError('Departure not found', 404);
  }

  return departure;
};

// @desc    Generate departures for a package
export const generateDepartures = async (payload) => {
  const { packageId, startDate, endDate, daysOfWeek = [], slotsPerDay = 1 } = payload;

  const packageExists = await Package.findById(packageId);
  if (!packageExists) {
    throw new AppError('Package not found', 404);
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  const departures = [];

  for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
    // If specific days of week are specified, check if current day matches
    if (daysOfWeek.length > 0 && !daysOfWeek.includes(date.getDay())) {
      continue;
    }

    // Check if departure already exists
    const existingDeparture = await TourDeparture.findOne({
      package: packageId,
      date: new Date(date)
    });

    if (!existingDeparture) {
      for (let i = 0; i < slotsPerDay; i++) {
        departures.push({
          package: packageId,
          tour: packageExists.tour,
          date: new Date(date),
          slots_available: packageExists.maxGroupSize,
          status: 'available'
        });
      }
    }
  }

  if (departures.length === 0) {
    return [];
  }

  const createdDepartures = await TourDeparture.insertMany(departures);

  return createdDepartures;
};
