// services/destinations/packageService.js
import Package from '../../../models/catalog/Package.js';
import AppError from '../../../utils/AppError.js';

// @desc    Get all packages for a specific tour
export const getPackagesByTour = async (tourId, query = {}) => {
  const { minPrice, maxPrice, difficulty, duration } = query;

  if (!tourId) {
    throw new AppError('Tour ID is required', 400);
  }

  const filter = { tour: tourId };

  // Apply filters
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
