// Package service for the catalog area.
// It returns the packages that belong to a tour and applies the optional
// price, difficulty and duration filters supplied by the caller.

import Package from '../../../models/catalog/Package.js';
import AppError from '../../../utils/AppError.js';

// Returns every package for the given tour ordered by ascending price.
// Optional filters narrow the result by price range, difficulty and duration.
// Throws an AppError when the tour id is missing.
export const getPackagesByTour = async (tourId, query = {}) => {
  const { minPrice, maxPrice, difficulty, duration } = query;

  if (!tourId) {
    throw new AppError('Tour ID is required', 400);
  }

  const filter = { tour: tourId };

  // Layer the optional filters on top of the tour constraint
  if (minPrice) filter.price = { ...(filter.price || {}), $gte: Number(minPrice) };
  if (maxPrice) filter.price = { ...(filter.price || {}), $lte: Number(maxPrice) };
  if (difficulty) filter.difficulty = difficulty;
  if (duration) filter.duration = duration;

  const packages = await Package.find(filter)
    .populate('tour', 'title destination')
    .populate('provider', 'companyName logo rating')
    .sort({ price: 1 });

  return packages;
};
