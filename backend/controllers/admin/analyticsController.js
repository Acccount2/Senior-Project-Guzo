import Destination from '../../models/Destinations/Destination.js';
import Tour from '../../models/Destinations/Tour.js';
import Booking from '../../models/Booking.js';
import User from '../../models/UserModel.js';
import Category from '../../models/Destinations/Category.js';

// Get dashboard analytics
export const getDashboardAnalytics = async (req, res) => {
  try {
    const {
      startDate,
      endDate,
      period = 'month' // can be: day, week, month, year
    } = req.query;

    // Date range filter
    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    // Run all in parallel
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
          $lookup: {
            from: 'destinations',
            localField: '_id',
            foreignField: 'category', // Destination schema must have category: { type: ObjectId, ref: 'Category' }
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

    // Revenue trend by period
    const revenueTrend = await getRevenueTrend(period, dateFilter);

    // Booking status distribution
    const bookingStatus = await Booking.aggregate([
      { $match: dateFilter },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Popular destinations and tours (join to resolve names from references)
    const popularDestinations = await Booking.aggregate([
      { $match: dateFilter },
      // Join departure
      { $lookup: { from: 'tourdepartures', localField: 'departure', foreignField: '_id', as: 'dep' } },
      { $unwind: { path: '$dep', preserveNullAndEmptyArrays: true } },
      // Join package
      { $lookup: { from: 'packages', localField: 'dep.package', foreignField: '_id', as: 'pkg' } },
      { $unwind: { path: '$pkg', preserveNullAndEmptyArrays: true } },
      // Determine tourId (prefer package.tour, fallback to dep.tour)
      { $addFields: { tourId: { $ifNull: ['$pkg.tour', '$dep.tour'] } } },
      // Join tour using resolved tourId
      { $lookup: { from: 'tours', localField: 'tourId', foreignField: '_id', as: 'tour' } },
      { $unwind: { path: '$tour', preserveNullAndEmptyArrays: true } },
      // Join destination
      { $lookup: { from: 'destinations', localField: 'tour.destination', foreignField: '_id', as: 'dest' } },
      { $unwind: { path: '$dest', preserveNullAndEmptyArrays: true } },
      // Compute robust destination name: actual destination name -> legacy booking.destinationName -> tour title
      { $addFields: { computedDestinationName: { $ifNull: [ '$dest.name', { $ifNull: [ '$destinationName', '$tour.title' ] } ] } } },
      // Build a unified grouping key: prefer destination _id, otherwise fall back to the computed name
      { $addFields: { groupKey: { $ifNull: [ '$dest._id', '$computedDestinationName' ] } } },
      // Group by the unified key so mixed records (with/without refs) collapse together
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

    // User growth
    const userGrowth = await getUserGrowth(period, dateFilter);

    // Response
    res.json({
      success: true,
      data: {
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
        bookingStatus: bookingStatus.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        popularDestinations,
        userGrowth,
        categories // already has { name, icon, count }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching analytics',
      error: error.message
    });
  }
};

// Revenue trend data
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

// User growth data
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


// Get detailed booking analytics
export const getBookingAnalytics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const analytics = await Booking.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          totalBookings: { $sum: 1 },
          averageBookingValue: { $avg: '$totalAmount' },
          completedBookings: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          cancelledBookings: {
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
          }
        }
      }
    ]);

    res.json({
      success: true,
      data: analytics[0] || {
        totalRevenue: 0,
        totalBookings: 0,
        averageBookingValue: 0,
        completedBookings: 0,
        cancelledBookings: 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching booking analytics',
      error: error.message
    });
  }
};

// In your analyticsController.js
export const exportAnalytics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const analytics = await getDashboardAnalyticsData(dateFilter);
    
    // Convert to CSV
    const csvData = convertAnalyticsToCSV(analytics);
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=analytics-export.csv');
    res.send(csvData);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error exporting analytics',
      error: error.message
    });
  }
};

const convertAnalyticsToCSV = (data) => {
  const headers = ['Metric', 'Value', 'Date Range'];
  const rows = [
    ['Total Revenue', data.overview.totalRevenue, 'N/A'],
    ['Total Bookings', data.overview.totalBookings, 'N/A'],
    ['Total Users', data.overview.totalUsers, 'N/A'],
    // Add more rows as needed
  ];

  return [headers, ...rows].map(row => row.join(',')).join('\n');
};