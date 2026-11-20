// services/destinations/packageService.js
import Package from '../../../models/catalog/Package.js';
import Tour from '../../../models/catalog/Tour.js';
import TourDeparture from '../../../models/catalog/TourDeparture.js';
import AppError from '../../../utils/AppError.js';

// @desc    Get all packages
export const getAllPackages = async (query = {}) => {
  const { page = 1, limit = 10, search = '', tour, isActive, isFeatured } = query;
  const filter = {};
  if (search) filter.name = { $regex: search, $options: 'i' };
  if (tour && tour.trim()) {
    const matchingTours = await Tour.find({ title: { $regex: tour.trim(), $options: 'i' } }).select('_id');
    filter.tour = { $in: matchingTours.map(t => t._id) };
  }
  if (typeof isActive !== 'undefined' && isActive !== '') filter.isActive = isActive === 'true' || isActive === true;
  if (typeof isFeatured !== 'undefined' && isFeatured !== '') filter.isFeatured = isFeatured === 'true' || isFeatured === true;
  const skip = (page - 1) * limit;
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

  // Fetch departures for each package and ensure isActive/isFeatured are present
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

// @desc    Get all packages for a specific provider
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

// @desc    Get a single package by ID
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

// @desc    Create a new package
export const createPackage = async (payload) => {
  // Separate departures from package data
  const { departures, ...packageData } = payload;
  const newPackage = new Package(packageData);
  await newPackage.save();

  // If departures are provided, create them and store references
  let createdDepartures = [];
  if (Array.isArray(departures) && departures.length > 0) {
    for (const dep of departures) {
      // Avoid duplicate departures for same date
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
        // Push reference to package.departures
        newPackage.departures.push(newDeparture._id);
      }
    }
    await newPackage.save(); // Save updated departures array
  }

  return { newPackage, createdDepartures };
};

// @desc    Update a package
export const updatePackage = async (id, payload) => {
  // Separate departures from package data
  const { departures, ...packageData } = payload;
  const updatedPackage = await Package.findByIdAndUpdate(
    id,
    packageData,
    { new: true, runValidators: true }
  );

  if (!updatedPackage) {
    throw new AppError('Package not found', 404);
  }

  // If departures are provided, upsert them and update references
  let upsertedDepartures = [];
  if (Array.isArray(departures) && departures.length > 0) {
    for (const dep of departures) {
      // Upsert: update if exists, else create
      const filter = { package: updatedPackage._id, date: new Date(dep.date) };
      const update = {
        tour: updatedPackage.tour,
        slots_available: dep.slots_available || updatedPackage.maxGroupSize,
        status: dep.status || 'available'
      };
      const opts = { upsert: true, new: true, setDefaultsOnInsert: true };
      const upserted = await TourDeparture.findOneAndUpdate(filter, update, opts);
      upsertedDepartures.push(upserted);
      // Add reference if not already present
      if (!updatedPackage.departures.includes(upserted._id)) {
        updatedPackage.departures.push(upserted._id);
      }
    }
    await updatedPackage.save();
  }

  return { updatedPackage, upsertedDepartures };
};

// @desc    Delete a package
export const deletePackage = async (id) => {
  const deletedPackage = await Package.findByIdAndDelete(id);

  if (!deletedPackage) {
    throw new AppError('Package not found', 404);
  }

  return deletedPackage;
};
