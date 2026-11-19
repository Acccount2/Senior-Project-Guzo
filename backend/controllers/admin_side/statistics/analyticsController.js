// controllers/admin/analyticsController.js
import * as analyticsService from '../../../services/admin_side/statistics/analyticsService.js';
import AppError from '../../../utils/AppError.js';

// Get dashboard analytics
export const getDashboardAnalytics = async (req, res) => {
  try {
    const data = await analyticsService.getDashboardAnalytics(req.query);

    // Response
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

// Get detailed booking analytics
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

// In your analyticsController.js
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
