// Provider analytics service.
// Produces the dashboard metrics used by the provider analytics screen.
// Every query is scoped to the provider so a provider only ever sees their own data.

import Destination from '../../../models/catalog/Destination.js';
import Tour from '../../../models/catalog/Tour.js';
import Package from '../../../models/catalog/Package.js';
import Category from '../../../models/catalog/Category.js';
import Location from '../../../models/catalog/Location.js';
import TourDeparture from '../../../models/catalog/TourDeparture.js';
import Booking from '../../../models/bookings/Booking.js';

// Return the full dashboard analytics payload for the supplied provider.
export const getDashboardAnalytics = async (providerId, query = {}) => {
  const {
    startDate,
    endDate,
    period = 'month'
  } = query;

  // Build the date range filter only when both bounds are provided.
  const dateFilter = {};
  if (startDate && endDate) {
    dateFilter.createdAt = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    };
  }

  // Resolve the departures owned by the provider so bookings can be scoped to them.
  const packages = await Package.find({ provider: providerId }).select('_id');
  const packageIds = packages.map((pkg) => pkg._id);
  const departures = await TourDeparture.find({ package: { $in: packageIds } }).select('_id');
  const departureIds = departures.map((dep) => dep._id);
  const bookingScope = { departure: { $in: departureIds } };

  // Run every count and aggregate query at once.
  const [
    totalDestinations,
    totalTours,
    totalPackages,
    totalBookings,
    totalRevenue,
    activeTours,
    totalCategories,
    totalLocations
  ] = await Promise.all([
    Destination.countDocuments({ provider: providerId }),
    Tour.countDocuments({ provider: providerId }),
    Package.countDocuments({ provider: providerId }),
    Booking.countDocuments({ ...bookingScope, ...dateFilter }),
    Booking.aggregate([
      { $match: { ...bookingScope, ...dateFilter, status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]),
    Tour.countDocuments({ provider: providerId, isActive: true }),
    Category.countDocuments({ provider: providerId }),
    Location.countDocuments({ provider: providerId })
  ]);

  // Build the revenue trend series for the requested period.
  const revenueTrend = await getRevenueTrend(bookingScope, period, dateFilter);

  // Group the provider bookings by their status.
  const bookingStatus = await Booking.aggregate([
    { $match: { ...bookingScope, ...dateFilter } },
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);

  // Rank the provider packages and destinations by bookings.
  const popularPackages = await getPopularPackages(bookingScope, dateFilter);
  const popularDestinations = await getPopularDestinations(bookingScope, dateFilter);

  // Assemble the response consumed by the dashboard.
  return {
    overview: {
      totalDestinations,
      totalTours,
      totalPackages,
      totalBookings: totalBookings || 0,
      totalRevenue: totalRevenue[0]?.total || 0,
      activeTours,
      totalCategories,
      totalLocations
    },
    revenueTrend,
    // Convert the grouped status rows into a status keyed map.
    bookingStatus: bookingStatus.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {}),
    popularPackages,
    popularDestinations
  };
};

// Build the revenue series grouped by the requested period bucket.
const getRevenueTrend = async (bookingScope, period, dateFilter) => {
  const format = {
    day: '%Y-%m-%d',
    week: '%Y-%U',
    month: '%Y-%m',
    year: '%Y'
  }[period];

  return Booking.aggregate([
    { $match: { ...bookingScope, ...dateFilter, status: 'paid' } },
    {
      $group: {
        _id: { $dateToString: { format, date: '$createdAt' } },
        revenue: { $sum: '$totalAmount' },
        bookings: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);
};

// Rank the provider packages by bookings while resolving the package name.
const getPopularPackages = async (bookingScope, dateFilter) => {
  return Booking.aggregate([
    { $match: { ...bookingScope, ...dateFilter } },
    // Attach the departure referenced by the booking.
    { $lookup: { from: 'tourdepartures', localField: 'departure', foreignField: '_id', as: 'dep' } },
    { $unwind: { path: '$dep', preserveNullAndEmptyArrays: true } },
    // Attach the package referenced by the departure.
    { $lookup: { from: 'packages', localField: 'dep.package', foreignField: '_id', as: 'pkg' } },
    { $unwind: { path: '$pkg', preserveNullAndEmptyArrays: true } },
    {
      $group: {
        _id: '$pkg._id',
        packageName: { $first: '$pkg.name' },
        bookings: { $sum: 1 },
        revenue: { $sum: '$totalAmount' }
      }
    },
    {
      $project: {
        package: { _id: '$_id', name: '$packageName' },
        packageName: 1,
        bookings: 1,
        revenue: 1
      }
    },
    { $sort: { bookings: -1 } },
    { $limit: 5 }
  ]);
};

// Rank the provider destinations by bookings while resolving the destination name.
const getPopularDestinations = async (bookingScope, dateFilter) => {
  return Booking.aggregate([
    { $match: { ...bookingScope, ...dateFilter } },
    // Attach the departure referenced by the booking.
    { $lookup: { from: 'tourdepartures', localField: 'departure', foreignField: '_id', as: 'dep' } },
    { $unwind: { path: '$dep', preserveNullAndEmptyArrays: true } },
    // Attach the package referenced by the departure.
    { $lookup: { from: 'packages', localField: 'dep.package', foreignField: '_id', as: 'pkg' } },
    { $unwind: { path: '$pkg', preserveNullAndEmptyArrays: true } },
    // Resolve the tour id preferring the package tour and falling back to the departure tour.
    { $addFields: { tourId: { $ifNull: ['$pkg.tour', '$dep.tour'] } } },
    // Attach the tour resolved from that id.
    { $lookup: { from: 'tours', localField: 'tourId', foreignField: '_id', as: 'tour' } },
    { $unwind: { path: '$tour', preserveNullAndEmptyArrays: true } },
    // Attach the destination referenced by the tour.
    { $lookup: { from: 'destinations', localField: 'tour.destination', foreignField: '_id', as: 'dest' } },
    { $unwind: { path: '$dest', preserveNullAndEmptyArrays: true } },
    // Group by destination so records without a reference collapse together.
    {
      $group: {
        _id: '$dest._id',
        destinationName: { $first: '$dest.name' },
        bookings: { $sum: 1 },
        revenue: { $sum: '$totalAmount' }
      }
    },
    { $sort: { bookings: -1 } },
    { $limit: 5 }
  ]);
};
