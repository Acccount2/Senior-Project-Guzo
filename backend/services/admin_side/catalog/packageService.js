// Package service.
// Manages tour packages for the admin panel including filtered listing,
// provider scoped listing, creation, update and deletion of packages together
// with their associated departures.
import Package from '../../../models/catalog/Package.js';
import Tour from '../../../models/catalog/Tour.js';
import TourDeparture from '../../../models/catalog/TourDeparture.js';
import AppError from '../../../utils/AppError.js';

// Return a paginated package list with optional filters plus the total and active counts.
export const getAllPackages = async (query = {}) => {
  const { page = 1, limit = 10, search = '', tour, isActive, isFeatured } = query;
  const filter = {};
  if (search) filter.name = { $regex: search, $options: 'i' };
  // Resolve the tour filter by matching tour titles first.
  if (tour && tour.trim()) {
    const matchingTours = await Tour.find({ title: { $regex: tour.trim(), $options: 'i' } }).select('_id');
    filter.tour = { $in: matchingTours.map(t => t._id) };
  }
  if (typeof isActive !== 'undefined' && isActive !== '') filter.isActive = isActive === 'true' || isActive === true;
  if (typeof isFeatured !== 'undefined' && isFeatured !== '') filter.isFeatured = isFeatured === 'true' || isFeatured === true;
  const skip = (page - 1) * limit;
  // Fetch the page of packages together with the total and active counts.
  const [packages, total, totalActive] = await Promise.all([
    Package.find(filter)
      .populate('tour', 'title destination')
      .populate('provider', 'companyName logo isActive rating')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Package.countDocuments(filter),
    Package.countDocuments({ ...filter, isActive: true })
  ]);

  // Attach each package departures and default the flag fields when they are absent.
  const packagesWithStatus = await Promise.all(packages.map(async pkg => {
    const departures = await TourDeparture.find({ package: pkg._id });
    return {
      ...pkg.toObject(),
      isActive: pkg.isActive === undefined ? true : pkg.isActive,
      isFeatured: pkg.isFeatured === undefined ? false : pkg.isFeatured,
      departures: departures
    };
  }));

  return {
    packages: packagesWithStatus,
    total,
    totalActive,
    page: Number(page),
    totalPages: Math.ceil(total / limit)
  };
};

// Return a paginated package list owned by one provider.
// Throws an AppError when no provider id is supplied.
export const getPackagesByProvider = async (providerId, query = {}) => {
  const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = query;

  if (!providerId) {
    throw new AppError('Provider ID is required', 400);
  }

  const filter = { provider: providerId };

  const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

  const [packages, total] = await Promise.all([
    Package.find(filter)
      .populate('tour', 'title destination')
      .populate('provider', 'companyName logo')
      .sort(sort)
      .skip(skip)
      .limit(Number(limit)),
    Package.countDocuments(filter)
  ]);

  return {
    packages,
    total,
    page: Number(page),
    totalPages: Math.ceil(total / limit),
  };
};

// Return one package by id with its tour, provider and departures populated.
// Throws an AppError when the package is missing.
export const getPackageById = async (id) => {
  const pkg = await Package.findById(id)
    .populate('tour', 'title destination')
    .populate('provider', 'companyName logo')
    .populate('departures');

  if (!pkg) {
    throw new AppError('Package not found', 404);
  }

  return pkg;
};

// Create a package and optionally its departures and return both results.
export const createPackage = async (payload) => {
  // Pull the departures array out so the rest can be saved as the package body.
  const { departures, ...packageData } = payload;
  const newPackage = new Package(packageData);
  await newPackage.save();

  // Create each supplied departure once and link it back to the package.
  let createdDepartures = [];
  if (Array.isArray(departures) && departures.length > 0) {
    for (const dep of departures) {
      // Skip a departure that already exists for the same date.
      const exists = await TourDeparture.findOne({ package: newPackage._id, date: new Date(dep.date) });
      if (!exists) {
        const newDeparture = new TourDeparture({
          package: newPackage._id,
          tour: newPackage.tour,
          date: new Date(dep.date),
          slots_available: dep.slots_available || newPackage.maxGroupSize,
          status: dep.status || 'available'
        });
        await newDeparture.save();
        createdDepartures.push(newDeparture);
        // Store the reference on the package.
        newPackage.departures.push(newDeparture._id);
      }
    }
    // Persist the updated departures array.
    await newPackage.save();
  }

  return { newPackage, createdDepartures };
};

// Update a package and upsert any supplied departures and return both results.
// Throws an AppError when the package is missing.
export const updatePackage = async (id, payload) => {
  // Pull the departures array out so the rest can be applied as package fields.
  const { departures, ...packageData } = payload;
  const updatedPackage = await Package.findByIdAndUpdate(
    id,
    packageData,
    { new: true, runValidators: true }
  );

  if (!updatedPackage) {
    throw new AppError('Package not found', 404);
  }

  // Upsert each supplied departure and keep the package references in sync.
  let upsertedDepartures = [];
  if (Array.isArray(departures) && departures.length > 0) {
    for (const dep of departures) {
      // Update the departure when the date matches otherwise create it.
      const filter = { package: updatedPackage._id, date: new Date(dep.date) };
      const update = {
        tour: updatedPackage.tour,
        slots_available: dep.slots_available || updatedPackage.maxGroupSize,
        status: dep.status || 'available'
      };
      const opts = { upsert: true, new: true, setDefaultsOnInsert: true };
      const upserted = await TourDeparture.findOneAndUpdate(filter, update, opts);
      upsertedDepartures.push(upserted);
      // Add the reference only when it is not already stored on the package.
      if (!updatedPackage.departures.includes(upserted._id)) {
        updatedPackage.departures.push(upserted._id);
      }
    }
    await updatedPackage.save();
  }

  return { updatedPackage, upsertedDepartures };
};

// Delete a package by id.
// Throws an AppError when the package is missing.
export const deletePackage = async (id) => {
  const deletedPackage = await Package.findByIdAndDelete(id);

  if (!deletedPackage) {
    throw new AppError('Package not found', 404);
  }

  return deletedPackage;
};
