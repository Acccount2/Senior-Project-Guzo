// controllers/admin/dashboardController.js
import * as dashboardService from '../../../services/admin_side/statistics/dashboardService.js';
import AppError from '../../../utils/AppError.js';

// Get dashboard statistics
export const getDashboardStats = async (req, res) => {
  try {
    const data = await dashboardService.getDashboardStats();

    res.status(200).json({
      success: true,
      data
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
    const data = await dashboardService.getRecentActivities(req.query);

    res.status(200).json({
      success: true,
      data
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
