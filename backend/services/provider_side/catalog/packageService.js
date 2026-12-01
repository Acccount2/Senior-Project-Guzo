// Provider side package service.
// Manages catalog packages and their tour departures for a single provider.
// Every read and write includes the provider id so a provider can only touch their own data.

import mongoose from 'mongoose';
import Package from '../../../models/catalog/Package.js';
import Tour from '../../../models/catalog/Tour.js';
import TourDeparture from '../../../models/catalog/TourDeparture.js';
import AppError from '../../../utils/AppError.js';

// Ensure a referenced tour exists and belongs to the given provider.
// A provider must never attach a package to another provider's tour.
const assertOwnTour = async (tourId, providerId) => {
  if (!mongoose.Types.ObjectId.isValid(tourId)) {
    throw new AppError('Invalid tour id format', 400);
  }
  const tour = await Tour.findOne({ _id: tourId, provider: providerId }).select('_id');
  if (!tour) {
    throw new AppError('You can only attach your own tours to a package.', 403);
  }
};

// Return a paginated list of packages owned by the provider.
// Applies optional search, tour title and active flag filters, then loads the departures
// for each package and fills in default active and featured values.
export const getOwnPackages = async (providerId, query = {}) => {
  const { page = 1, limit = 10, search = '', tour, isActive } = query;
  const filter = { provider: providerId };

  // Search across the package name and description.
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }

  // Filter by tour title by first resolving the matching tours to ids.
  if (tour && tour.trim()) {
    const matchingTours = await Tour.find({ title: { $regex: tour.trim(), $options: 'i' } }).select('_id');
    filter.tour = { $in: matchingTours.map(t => t._id) };
  }

  if (typeof isActive !== 'undefined' && isActive !== '') {
    filter.isActive = isActive === 'true' || isActive === true;
  }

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

  // Attach the departures of each package and normalise the active and featured flags.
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

// Return one package by id while enforcing provider ownership.
// Throws an AppError when no matching package is found.
export const getOwnPackageById = async (id, providerId) => {
  const pkg = await Package.findOne({ _id: id, provider: providerId })
    .populate('tour', 'title destination')
    .populate('provider', 'companyName logo')
    .populate('departures');

  if (!pkg) {
    throw new AppError('Package not found', 404);
  }

  return pkg;
};

// Create a package for the provider together with any supplied departures.
// The provider id is forced from the caller and cannot be overridden by the payload.
export const createOwnPackage = async (providerId, payload = {}) => {
  // Split departures out of the payload before building the package document.
  const { departures, ...packageData } = payload;

  // A package may only reference a tour owned by the same provider.
  if (packageData.tour) {
    await assertOwnTour(packageData.tour, providerId);
  }

  // Never trust a provider id coming from the request body.
  const newPackage = new Package({ ...packageData, provider: providerId });
  await newPackage.save();

  // Create each departure and store its reference on the package.
  let createdDepartures = [];
  if (Array.isArray(departures) && departures.length > 0) {
    for (const dep of departures) {
      // Skip a departure when one already exists for the same package and date.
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

        // Push the new departure reference onto the package.
        newPackage.departures.push(newDeparture._id);
      }
    }

    // Persist the updated departures array.
    await newPackage.save();
  }

  return { newPackage, createdDepartures };
};

// Update a package owned by the provider and upsert any supplied departures.
// Throws an AppError when no matching package is found.
export const updateOwnPackage = async (id, providerId, payload = {}) => {
  // Split departures out of the payload so only package fields are updated.
  const { departures, ...packageData } = payload;

  // A package may only be re-pointed at a tour owned by the same provider.
  if (packageData.tour) {
    await assertOwnTour(packageData.tour, providerId);
  }

  const updatedPackage = await Package.findOneAndUpdate(
    { _id: id, provider: providerId },
    packageData,
    { new: true, runValidators: true }
  );

  if (!updatedPackage) {
    throw new AppError('Package not found', 404);
  }

  // Upsert each departure and keep the package references in sync.
  let upsertedDepartures = [];
  if (Array.isArray(departures) && departures.length > 0) {
    for (const dep of departures) {
      // Update the departure when it exists, otherwise create it.
      const filter = { package: updatedPackage._id, date: new Date(dep.date) };
      const update = {
        tour: updatedPackage.tour,
        slots_available: dep.slots_available || updatedPackage.maxGroupSize,
        status: dep.status || 'available'
      };
      const opts = { upsert: true, new: true, setDefaultsOnInsert: true };
      const upserted = await TourDeparture.findOneAndUpdate(filter, update, opts);
      upsertedDepartures.push(upserted);

      // Add the reference only when the package does not already hold it.
      if (!updatedPackage.departures.includes(upserted._id)) {
        updatedPackage.departures.push(upserted._id);
      }
    }
    await updatedPackage.save();
  }

  return { updatedPackage, upsertedDepartures };
};

// Delete a package owned by the provider.
// Throws an AppError when no matching package is found.
export const deleteOwnPackage = async (id, providerId) => {
  const deletedPackage = await Package.findOneAndDelete({ _id: id, provider: providerId });

  if (!deletedPackage) {
    throw new AppError('Package not found', 404);
  }

  return deletedPackage;
};
