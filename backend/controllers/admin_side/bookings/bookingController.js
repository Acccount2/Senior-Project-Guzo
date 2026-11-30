// Booking controller for the admin side. It exposes handlers to list, read,
// update and remove bookings while delegating all data access to the booking service.

import * as bookingService from '../../../services/admin_side/bookings/bookingService.js';
import AppError from '../../../utils/AppError.js';

// Return every booking in the system for the admin view.
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await bookingService.getAllBookings();
    return res.json({ success: true, data: bookings });
  } catch (error) {
    // Send a known application error with its own status code.
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: "Failed to fetch all bookings" });
  }
};

// Return a single booking using the id taken from the request parameters.
export const getBookingById = async (req, res) => {
  try {
    const booking = await bookingService.getBookingById(req.params.id);
    return res.json({ success: true, data: booking });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: "Failed to fetch booking" });
  }
};

// Change the status of a booking using the value supplied in the request body.
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const booking = await bookingService.updateBookingStatus(req.params.id, status);

    return res.json({ success: true, data: booking });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: "Failed to update booking status" });
  }
};

// Approve or reject the pending refund request on a booking.
// The decision is read from the request body.
export const decideBookingRefund = async (req, res) => {
  try {
    const { action } = req.body;

    const booking = await bookingService.decideRefund(req.params.id, action);

    return res.json({ success: true, data: booking });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: "Failed to update refund" });
  }
};

// Remove a booking identified by the id in the request parameters.
export const deleteBooking = async (req, res) => {
  try {
    await bookingService.deleteBooking(req.params.id);

    return res.json({ success: true, message: "Booking deleted successfully" });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: "Failed to delete booking" });
  }
};
