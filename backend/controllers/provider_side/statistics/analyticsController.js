// Analytics controller for the provider side. It exposes the handler that
// returns dashboard analytics scoped to the authenticated provider.

import * as analyticsService from '../../../services/provider_side/statistics/analyticsService.js';
import AppError from '../../../utils/AppError.js';

// Return the main dashboard analytics summary for the authenticated provider.
export const getDashboardAnalytics = async (req, res) => {
  try {
    const data = await analyticsService.getDashboardAnalytics(req.provider._id, req.query);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({
      success: false,
      message: 'Error fetching analytics',
      error: error.message
    });
  }
};
