// Dashboard controller for the admin side. It exposes handlers that return the
// main dashboard statistics and the list of recent activities.

import * as dashboardService from '../../../services/admin_side/statistics/dashboardService.js';
import AppError from '../../../utils/AppError.js';

// Return the aggregated statistics shown on the admin dashboard.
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

// Return the most recent activities for the admin dashboard.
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
