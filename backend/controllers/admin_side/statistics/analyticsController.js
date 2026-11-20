// Analytics controller for the admin side. It exposes handlers that return
// dashboard and booking analytics and that export analytics data as a CSV file.

import * as analyticsService from '../../../services/admin_side/statistics/analyticsService.js';
import AppError from '../../../utils/AppError.js';

// Return the main dashboard analytics summary.
export const getDashboardAnalytics = async (req, res) => {
  try {
    const data = await analyticsService.getDashboardAnalytics(req.query);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching analytics',
      error: error.message
    });
  }
};

// Return detailed booking analytics.
export const getBookingAnalytics = async (req, res) => {
  try {
    const data = await analyticsService.getBookingAnalytics(req.query);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching booking analytics',
      error: error.message
    });
  }
};

// Build an analytics CSV file and send it to the client as a download.
export const exportAnalytics = async (req, res) => {
  try {
    const csvData = await analyticsService.exportAnalytics(req.query);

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
