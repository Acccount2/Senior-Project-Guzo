// Booking administration service.
// This module provides helpers used by the admin panel to list, inspect,
// update and remove customer bookings while keeping departure inventory in sync.
import mongoose from 'mongoose';
import Booking from '../../../models/bookings/Booking.js';
import TourDeparture from '../../../models/catalog/TourDeparture.js';
import AppError from '../../../utils/AppError.js';
import { applyRefundDecision } from '../../shared/bookings/refundService.js';
import { releaseDepartureSeats } from '../../shared/bookings/seatService.js';

// Return every booking sorted by newest first with the departure, package and tour relations populated.
export const getAllBookings = async () => {
  const bookings = await Booking.find({})
    .populate({
      path: 'departure',
      populate: {
        path: 'package',
        populate: [
          {
            path: 'tour',
            select: 'title images destination provider',
            populate: {
              path: 'destination',
              select: 'name'
            }
          },
        ]
      }
    })
    .sort({ createdAt: -1 });

  return bookings;
};

// Return a single booking by id with its departure and package relations populated.
// Throws an AppError when the booking is missing.
export const getBookingById = async (id) => {
  const booking = await Booking.findById(id)
    .populate({
      path: 'departure',
      populate: {
        path: 'package',
        populate: [
          { path: 'tour', select: 'title images destination provider' },
        ]
      }
    });
  if (!booking) {
    throw new AppError("Booking not found", 404);
  }
  return booking;
};

// Validate the requested status, load the booking and persist the change.
// Sets paidAt the first time a booking becomes paid.
// Throws an AppError when the status is invalid or the booking is missing.
export const updateBookingStatus = async (id, status) => {
  if (!["pending", "paid", "failed", "refund_requested", "refunded"].includes(status)) {
    throw new AppError("Invalid status", 400);
  }

  const booking = await Booking.findById(id);
  if (!booking) {
    throw new AppError("Booking not found", 404);
  }

  booking.status = status;
  if (status === "paid" && !booking.paidAt) {
    booking.paidAt = new Date();
  }
  await booking.save();

  return booking;
};

// Approve or reject the pending refund request on a booking.
// Approving moves the booking to refunded, rejecting returns it to paid.
// Throws an AppError when the booking is missing or has no pending refund request.
export const decideRefund = async (id, action) => {
  const booking = await Booking.findById(id);
  if (!booking) {
    throw new AppError("Booking not found", 404);
  }

  applyRefundDecision(booking, action);
  await booking.save();

  // An approved refund returns the seats the booking was holding.
  if (booking.status === 'refunded') {
    await releaseDepartureSeats(booking.departure, booking.travelers);
  }

  return booking;
};

// Remove a booking inside a transaction and release its reserved departure slots
// back to inventory when the booking is still pending or paid.
export const deleteBooking = async (id) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const booking = await Booking.findById(id).session(session);
    if (!booking) {
      throw new Error("Booking not found.");
    }

    // Give the reserved seats back and reopen the departure when it was fully booked.
    if (booking.status === 'paid' || booking.status === 'pending') {
      const departure = await TourDeparture.findById(booking.departure).session(session);
      if (departure) {
        departure.slots_available += booking.travelers;
        if (departure.status === 'fully_booked' && departure.slots_available > 0) {
          departure.status = 'available';
        }
        await departure.save({ session });
      }
    }

    await Booking.findByIdAndDelete(id, { session });

    await session.commitTransaction();
    return;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};
