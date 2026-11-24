// Dashboard controller for the provider side. It exposes the handler that
// returns the aggregated statistics shown on the provider dashboard.

import * as dashboardService from '../../../services/provider_side/statistics/dashboardService.js';
import AppError from '../../../utils/AppError.js';

// Return the aggregated statistics for the authenticated provider.
export const getDashboardStats = async (req, res) => {
  try {
    const data = await dashboardService.getDashboardStats(req.provider._id);

    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics',
      error: error.message
    });
  }
};
