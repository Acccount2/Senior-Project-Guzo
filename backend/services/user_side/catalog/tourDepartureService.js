// Tour departure service for the catalog area.
// It lists departures by package or by tour with date and status filters and
// resolves a single departure with its package and tour details populated.

import TourDeparture from '../../../models/catalog/TourDeparture.js';
import AppError from '../../../utils/AppError.js';

// Returns the departures for a package ordered by date.
// Optional filters narrow the result by start date, end date and status.
// Throws an AppError when the package id is missing.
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

// Returns the departures for a tour ordered by date.
// Optional filters narrow the result by start date, end date and status.
// Throws an AppError when the tour id is missing.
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

// Returns a single departure by id with its package and tour details populated.
// Throws an AppError when no departure matches the id.
export const getDepartureById = async (id) => {
  const departure = await TourDeparture.findById(id)
    .populate({
      path: 'package',
      populate: {
        path: 'tour',
        select: 'title images destination description category rating reviewCount provider'
      }
    })
    .populate('tour', 'title images destination description category rating reviewCount provider');

  if (!departure) {
    throw new AppError("Tour departure not found.", 404);
  }

  return departure;
};
