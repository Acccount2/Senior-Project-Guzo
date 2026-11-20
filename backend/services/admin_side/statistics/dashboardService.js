// Dashboard service.
// Aggregates the headline statistics and the recent activity feed shown on the
// admin dashboard home screen.
import User from '../../../models/users/UserModel.js';
import Destination from '../../../models/catalog/Destination.js';
import Tour from '../../../models/catalog/Tour.js';

// Return the dashboard statistics block with totals, trends and growth analytics.
export const getDashboardStats = async () => {
  // Anchor the trend windows on today, thirty days ago and sixty days ago.
  const currentDate = new Date();
  const thirtyDaysAgo = new Date(currentDate.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysAgo = new Date(currentDate.getTime() - 60 * 24 * 60 * 60 * 1000);

  // Resolve every count and aggregate needed by the dashboard in one batch.
  const [
    totalDestinations,
    totalTours,
    totalUsers,
    activeDestinations,
    activeTours,
    recentUsers,
    previousUsers,
    recentDestinations,
    previousDestinations,
    recentTours,
    previousTours,
    usersByRole,
    destinationsByCategory
  ] = await Promise.all([
    // Global totals.
    Destination.countDocuments(),
    Tour.countDocuments(),
    User.countDocuments(),

    // Active content totals.
    Destination.countDocuments({ isActive: true }),
    Tour.countDocuments({ isActive: { $ne: false } }),

    // Recent and previous thirty day windows used for the trends.
    User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
    User.countDocuments({
      createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo }
    }),
    Destination.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
    Destination.countDocuments({
      createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo }
    }),
    Tour.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
    Tour.countDocuments({
      createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo }
    }),

    // Extra breakdowns for the analytics section.
    User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]),
    Destination.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ])
  ]);

  // Compare a recent value against the previous window and describe the change.
  const calculateTrend = (current, previous) => {
    if (previous === 0) return current > 0 ? { direction: 'up', percentage: 100 } : { direction: 'neutral', percentage: 0 };
    const change = ((current - previous) / previous) * 100;
    return {
      direction: change > 0 ? 'up' : change < 0 ? 'down' : 'neutral',
      percentage: Math.abs(change).toFixed(1)
    };
  };

  const usersTrend = calculateTrend(recentUsers, previousUsers);
  const destinationsTrend = calculateTrend(recentDestinations, previousDestinations);
  const toursTrend = calculateTrend(recentTours, previousTours);

  // Count favorites as a stand in for bookings until real booking data is wired in.
  const totalBookings = await User.aggregate([
    { $unwind: { path: '$favorites', preserveNullAndEmptyArrays: true } },
    { $group: { _id: null, count: { $sum: 1 } } }
  ]);

  const bookingsCount = totalBookings[0]?.count || 0;

  return {
    stats: {
      destinations: {
        total: totalDestinations,
        active: activeDestinations,
        trend: destinationsTrend
      },
      tours: {
        total: totalTours,
        active: activeTours,
        trend: toursTrend
      },
      users: {
        total: totalUsers,
        trend: usersTrend,
        // Convert the grouped role rows into a role keyed map.
        byRole: usersByRole.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {})
      },
      bookings: {
        total: bookingsCount,
        // Static placeholder until real booking trends are tracked.
        trend: { direction: 'up', percentage: '5.2' }
      }
    },
    analytics: {
      destinationsByCategory: destinationsByCategory,
      growth: {
        users: recentUsers,
        destinations: recentDestinations,
        tours: recentTours
      }
    }
  };
};

// Return a merged and time sorted activity feed for the dashboard.
export const getRecentActivities = async (query = {}) => {
  const limit = parseInt(query.limit) || 10;

  // Pull the latest users, destinations and tours.
  const recentUsers = await User.find()
    .sort({ createdAt: -1 })
    .limit(3)
    .select('firstName lastName email createdAt');

  const recentDestinations = await Destination.find()
    .sort({ createdAt: -1 })
    .limit(3)
    .select('name createdAt');
    // The creator populate is intentionally left disabled here.

  const recentTours = await Tour.find()
    .sort({ updatedAt: -1 })
    .limit(3)
    .select('title updatedAt');
    // The creator populate is intentionally left disabled here.

  // Collect every activity into a single feed.
  const activities = [];

  // Add one entry per recent user.
  recentUsers.forEach(user => {
    activities.push({
      type: 'user',
      message: `New user registered: ${user.firstName} ${user.lastName}`,
      time: user.createdAt,
      user: 'System',
      entityId: user._id
    });
  });

  // Add one entry per recent destination.
  recentDestinations.forEach(destination => {
    const creatorName = destination.createdBy
      ? `${destination.createdBy.firstName} ${destination.createdBy.lastName}`
      : 'Admin User';
    activities.push({
      type: 'destination',
      message: `New destination "${destination.name}" was added`,
      time: destination.createdAt,
      user: creatorName,
      entityId: destination._id
    });
  });

  // Add one entry per recent tour.
  recentTours.forEach(tour => {
    const creatorName = tour.createdBy
      ? `${tour.createdBy.firstName} ${tour.createdBy.lastName}`
      : 'Tour Provider';
    activities.push({
      type: 'tour',
      message: `Tour package "${tour.title}" was updated`,
      time: tour.updatedAt,
      user: creatorName,
      entityId: tour._id
    });
  });

  // Sort the feed by time and keep only the requested number of entries.
  activities.sort((a, b) => new Date(b.time) - new Date(a.time));
  const limitedActivities = activities.slice(0, limit);

  // Render an absolute date as a short relative phrase.
  const formatTimeAgo = (date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now - new Date(date)) / 1000);

    if (diffInSeconds < 60) return `${diffInSeconds} seconds ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    return `${Math.floor(diffInSeconds / 86400)} days ago`;
  };

  // Attach the relative time to each activity while keeping the raw time.
  const formattedActivities = limitedActivities.map(activity => ({
    ...activity,
    timeAgo: formatTimeAgo(activity.time),
    time: activity.time
  }));

  return formattedActivities;
};
