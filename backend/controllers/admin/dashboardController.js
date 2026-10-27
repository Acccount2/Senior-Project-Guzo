import User from '../../models/UserModel.js';
import Destination from '../../models/Destinations/Destination.js';
import Tour from '../../models/Destinations/Tour.js';

// Get dashboard statistics
export const getDashboardStats = async (req, res) => {
  try {
    // Get current date and date 30 days ago for trend calculation
    const currentDate = new Date();
    const thirtyDaysAgo = new Date(currentDate.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(currentDate.getTime() - 60 * 24 * 60 * 60 * 1000);

    // Get total counts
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
      // Total counts
      Destination.countDocuments(),
      Tour.countDocuments(),
      User.countDocuments(),
      
      // Active content
      Destination.countDocuments({ isActive: true }),
      Tour.countDocuments({ isActive: { $ne: false } }),
      
      // Recent counts (last 30 days)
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
      
      // Additional analytics
      User.aggregate([
        { $group: { _id: '$role', count: { $sum: 1 } } }
      ]),
      Destination.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ])
    ]);

    // Calculate trends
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

    // Get total favorites/bookings count (using favorites as booking proxy)
    const totalBookings = await User.aggregate([
      { $unwind: { path: '$favorites', preserveNullAndEmptyArrays: true } },
      { $group: { _id: null, count: { $sum: 1 } } }
    ]);

    const bookingsCount = totalBookings[0]?.count || 0;

    res.status(200).json({
      success: true,
      data: {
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
            byRole: usersByRole.reduce((acc, item) => {
              acc[item._id] = item.count;
              return acc;
            }, {})
          },
          bookings: {
            total: bookingsCount,
            trend: { direction: 'up', percentage: '5.2' } // Placeholder trend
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
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get recent activities
export const getRecentActivities = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    
    // Get recent users
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(3)
      .select('firstName lastName email createdAt');

    // Get recent destinations
    const recentDestinations = await Destination.find()
      .sort({ createdAt: -1 })
      .limit(3)
      .select('name createdAt');
      // .populate('createdBy', 'firstName lastName');

    // Get recent tours
    const recentTours = await Tour.find()
      .sort({ updatedAt: -1 })
      .limit(3)
      .select('title updatedAt');
      // .populate('createdBy', 'firstName lastName');

    // Create activity feed
    const activities = [];

    // Add recent users
    recentUsers.forEach(user => {
      activities.push({
        type: 'user',
        message: `New user registered: ${user.firstName} ${user.lastName}`,
        time: user.createdAt,
        user: 'System',
        entityId: user._id
      });
    });

    // Add recent destinations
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

    // Add recent tours
    recentTours.forEach(tour => {
      const creatorName = tour.createdBy 
        ? `${tour.createdBy.firstName} ${tour.createdBy.lastName}`
        : 'Tour Guide';
      activities.push({
        type: 'tour',
        message: `Tour package "${tour.title}" was updated`,
        time: tour.updatedAt,
        user: creatorName,
        entityId: tour._id
      });
    });

    // Sort by time and limit
    activities.sort((a, b) => new Date(b.time) - new Date(a.time));
    const limitedActivities = activities.slice(0, limit);

    // Format time to relative format
    const formatTimeAgo = (date) => {
      const now = new Date();
      const diffInSeconds = Math.floor((now - new Date(date)) / 1000);
      
      if (diffInSeconds < 60) return `${diffInSeconds} seconds ago`;
      if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
      if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
      return `${Math.floor(diffInSeconds / 86400)} days ago`;
    };

    const formattedActivities = limitedActivities.map(activity => ({
      ...activity,
      timeAgo: formatTimeAgo(activity.time),
      time: activity.time // Keep original time for sorting if needed
    }));

    res.status(200).json({
      success: true,
      data: formattedActivities
    });
  } catch (error) {
    console.error('Error fetching recent activities:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recent activities',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
