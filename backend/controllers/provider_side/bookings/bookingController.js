// controllers/provider_side/bookings/bookingController.js
import * as bookingService from '../../../services/provider_side/bookings/bookingService.js';
import AppError from '../../../utils/AppError.js';

// @desc    Get all bookings for the provider's packages
export const getOwnBookings = async (req, res) => {
  try {
    const data = await bookingService.getOwnBookings(req.provider._id);
    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Failed to fetch bookings', error: error.message });
  }
};

// @desc    Get per-package booking summary for the provider
export const getOwnBookedPackages = async (req, res) => {
  try {
    const data = await bookingService.getOwnBookedPackages(req.provider._id);
    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Failed to fetch booked packages', error: error.message });
  }
};
