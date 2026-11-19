import * as bookingService from '../../../services/admin_side/bookings/bookingService.js';
import AppError from '../../../utils/AppError.js';

// Admin: Get all bookings
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await bookingService.getAllBookings();
    return res.json({ success: true, data: bookings });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: "Failed to fetch all bookings" });
  }
};

// Admin: Get booking by ID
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

// Admin: Update booking status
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

// Admin: Delete a booking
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
