// Provider side booking controller. Handles requests for bookings made against
// the packages owned by the authenticated provider. Each handler delegates to
// the booking service and maps failures to the right HTTP response.

import * as bookingService from '../../../services/provider_side/bookings/bookingService.js';
import AppError from '../../../utils/AppError.js';

// Return every booking that belongs to the provider packages.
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

// Return a booking summary grouped by package for the provider.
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

// Approve or reject the pending refund request on one of the provider's bookings.
// The decision is read from the request body.
export const decideOwnBookingRefund = async (req, res) => {
  try {
    const { action } = req.body;
    const data = await bookingService.decideOwnRefund(req.provider._id, req.params.id, action);
    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Failed to update refund', error: error.message });
  }
};
