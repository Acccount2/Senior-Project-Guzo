// Tour departure service.
// Manages scheduled departures for tour packages including filtered listing,
// creation, update, deletion and bulk generation across a date range.
import TourDeparture from '../../../models/catalog/TourDeparture.js';
import Package from '../../../models/catalog/Package.js';
import AppError from '../../../utils/AppError.js';

// Return a filtered, sorted and paginated list of departures with the package and tour populated.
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

  // Translate each provided option into a Mongo query condition.
  if (packageId) filter.package = packageId;
  if (tourId) filter.tour = tourId;
  if (status) filter.status = status;
  // Narrow the date range on both ends when bounds are provided.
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

// Create a departure for a package on a given date and return it populated.
// Throws an AppError when the package is missing or the departure already exists.
export const createDeparture = async (payload) => {
  const { package: packageId, date, slots_available } = payload;

  // Confirm the parent package exists before creating the departure.
  const packageExists = await Package.findById(packageId);
  if (!packageExists) {
    throw new AppError('Package not found', 404);
  }

  // Reject a duplicate departure for the same package and date.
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

// Update a departure by id and return it populated.
// Throws an AppError when the departure is missing.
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

// Delete a departure by id.
// Throws an AppError when the departure is missing.
export const deleteDeparture = async (id) => {
  const departure = await TourDeparture.findByIdAndDelete(id);

  if (!departure) {
    throw new AppError('Departure not found', 404);
  }

  return departure;
};

// Generate departures for a package across a date range using optional weekday filters.
// Throws an AppError when the package is missing.
export const generateDepartures = async (payload) => {
  const { packageId, startDate, endDate, daysOfWeek = [], slotsPerDay = 1 } = payload;

  const packageExists = await Package.findById(packageId);
  if (!packageExists) {
    throw new AppError('Package not found', 404);
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  const departures = [];

  // Walk each day in the range and add the slots that match the weekday filter.
  for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
    // Skip days that are not part of the requested weekdays.
    if (daysOfWeek.length > 0 && !daysOfWeek.includes(date.getDay())) {
      continue;
    }

    // Skip a day that already has a departure for this package.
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

  // Return early when nothing new was generated.
  if (departures.length === 0) {
    return [];
  }

  const createdDepartures = await TourDeparture.insertMany(departures);

  return createdDepartures;
};
