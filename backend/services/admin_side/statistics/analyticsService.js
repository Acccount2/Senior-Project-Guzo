// Analytics service.
// Produces the dashboard metrics, booking analytics and CSV export used by the
// admin statistics screens.
import Destination from '../../../models/catalog/Destination.js';
import Tour from '../../../models/catalog/Tour.js';
import Booking from '../../../models/bookings/Booking.js';
import User from '../../../models/users/UserModel.js';
import Category from '../../../models/catalog/Category.js';

// Return the full dashboard analytics payload for the supplied date range and period.
export const getDashboardAnalytics = async (query = {}) => {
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

  // Run every count and aggregate query at once.
  const [
    totalDestinations,
    totalTours,
    totalBookings,
    totalUsers,
    totalRevenue,
    activeTours,
    featuredDestinations,
    categories
  ] = await Promise.all([
    Destination.countDocuments(),
    Tour.countDocuments(),
    Booking.countDocuments(dateFilter),
    User.countDocuments({ role: 'user' }),
    Booking.aggregate([
      { $match: { ...dateFilter, status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]),
    Tour.countDocuments({ isActive: true }),
    Destination.countDocuments({ isFeatured: true }),
    Category.aggregate([
      {
        // Join the destinations that reference each category.
        $lookup: {
          from: 'destinations',
          localField: '_id',
          foreignField: 'category',
          as: 'destinations'
        }
      },
      {
        $project: {
          name: 1,
          icon: 1,
          count: { $size: '$destinations' }
        }
      }
    ])
  ]);

  // Build the revenue trend series for the requested period.
  const revenueTrend = await getRevenueTrend(period, dateFilter);

  // Group the bookings by their status.
  const bookingStatus = await Booking.aggregate([
    { $match: dateFilter },
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);

  // Rank the top destinations and tours while resolving names from their references.
  const popularDestinations = await Booking.aggregate([
    { $match: dateFilter },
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
    // Compute a display name preferring the destination name then the legacy name then the tour title.
    { $addFields: { computedDestinationName: { $ifNull: [ '$dest.name', { $ifNull: [ '$destinationName', '$tour.title' ] } ] } } },
    // Build a grouping key preferring the destination id and falling back to the computed name.
    { $addFields: { groupKey: { $ifNull: [ '$dest._id', '$computedDestinationName' ] } } },
    // Group by that key so records with and without references collapse together.
    {
      $group: {
        _id: '$groupKey',
        destId: { $first: '$dest._id' },
        destName: { $first: '$computedDestinationName' },
        tourName: { $first: '$tour.title' },
        bookings: { $sum: 1 },
        revenue: { $sum: '$totalAmount' }
      }
    },
    {
      $project: {
        destination: { _id: '$destId', name: '$destName' },
        bookings: 1,
        revenue: 1,
        tourName: 1,
        destinationName: { $ifNull: [ '$destName', '$tourName' ] }
      }
    },
    { $sort: { bookings: -1 } },
    { $limit: 5 }
  ]);

  // Build the user growth series for the same period.
  const userGrowth = await getUserGrowth(period, dateFilter);

  // Assemble the response consumed by the dashboard.
  return {
    overview: {
      totalDestinations,
      totalTours,
      totalBookings: totalBookings || 0,
      totalUsers,
      totalRevenue: totalRevenue[0]?.total || 0,
      activeTours,
      featuredDestinations
    },
    revenueTrend,
    // Convert the grouped status rows into a status keyed map.
    bookingStatus: bookingStatus.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {}),
    popularDestinations,
    userGrowth,
    categories
  };
};

// Build the revenue series grouped by the requested period bucket.
const getRevenueTrend = async (period, dateFilter) => {
  const format = {
    day: '%Y-%m-%d',
    week: '%Y-%U',
    month: '%Y-%m',
    year: '%Y'
  }[period];

  return Booking.aggregate([
    { $match: { ...dateFilter, status: 'paid' } },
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

// Build the new user series grouped by the requested period bucket.
const getUserGrowth = async (period, dateFilter) => {
  const format = {
    day: '%Y-%m-%d',
    week: '%Y-%U',
    month: '%Y-%m',
    year: '%Y'
  }[period];

  return User.aggregate([
    { $match: { ...dateFilter, role: 'user' } },
    {
      $group: {
        _id: { $dateToString: { format, date: '$createdAt' } },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);
};

// Return aggregate booking metrics such as revenue and cancellation totals.
export const getBookingAnalytics = async (query = {}) => {
  const { startDate, endDate } = query;

  const dateFilter = {};
  if (startDate && endDate) {
    dateFilter.createdAt = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    };
  }

  // One group stage that computes every metric in a single pass.
  const analytics = await Booking.aggregate([
    { $match: dateFilter },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$totalAmount' },
        totalBookings: { $sum: 1 },
        averageBookingValue: { $avg: '$totalAmount' },
        // Count completed and cancelled bookings with conditional sums.
        completedBookings: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
        },
        cancelledBookings: {
          $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
        }
      }
    }
  ]);

  // Fall back to zeroed metrics when no booking matched the filter.
  return analytics[0] || {
    totalRevenue: 0,
    totalBookings: 0,
    averageBookingValue: 0,
    completedBookings: 0,
    cancelledBookings: 0
  };
};

// Export the dashboard analytics as a CSV string for the supplied date range.
export const exportAnalytics = async (query = {}) => {
  const { startDate, endDate } = query;

  const dateFilter = {};
  if (startDate && endDate) {
    dateFilter.createdAt = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    };
  }

  const analytics = await getDashboardAnalyticsData(dateFilter);

  // Flatten the analytics payload into a CSV document.
  return convertAnalyticsToCSV(analytics);
};

// Convert the overview metrics into a simple CSV document.
const convertAnalyticsToCSV = (data) => {
  const headers = ['Metric', 'Value', 'Date Range'];
  const rows = [
    ['Total Revenue', data.overview.totalRevenue, 'N/A'],
    ['Total Bookings', data.overview.totalBookings, 'N/A'],
    ['Total Users', data.overview.totalUsers, 'N/A'],
  ];

  return [headers, ...rows].map(row => row.join(',')).join('\n');
};
