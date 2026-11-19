// services/destinations/tourDepartureService.js
import TourDeparture from '../../../models/catalog/TourDeparture.js';
import AppError from '../../../utils/AppError.js';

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
