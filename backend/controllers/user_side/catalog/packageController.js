import * as packageService from '../../../services/user_side/catalog/packageService.js';
import AppError from '../../../utils/AppError.js';

// @desc    Get all packages for a specific tour
// @route   GET /api/packages/by-tour/:tourId
// @access  Public
export const getPackagesByTour = async (req, res) => {
  try {
    const data = await packageService.getPackagesByTour(req.params.tourId, req.query);

    return res.json({
      success: true,
      data
    });
  } catch (err) {
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    console.error("getPackagesByTour err:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};
