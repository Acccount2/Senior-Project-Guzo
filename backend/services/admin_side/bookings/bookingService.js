import mongoose from 'mongoose';
import Booking from '../../../models/bookings/Booking.js';
import TourDeparture from '../../../models/catalog/TourDeparture.js';
import AppError from '../../../utils/AppError.js';

// Admin: Get all bookings
export const getAllBookings = async () => {
  const bookings = await Booking.find({})
    .populate({
      path: 'departure',
      populate: {
        path: 'package',
        populate: [
          {
            path: 'tour',
            select: 'title images destination provider', // Use title
            populate: {
              path: 'destination',
              select: 'name' // Populate the destination name
            }
          },
        ]
      }
    })
    .sort({ createdAt: -1 });

  return bookings;
};

// Admin: Get booking by ID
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

// Admin: Update booking status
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

// Admin: Delete a booking
export const deleteBooking = async (id) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const booking = await Booking.findById(id).session(session);
    if (!booking) {
      throw new Error("Booking not found.");
    }

    // Increment slots back if booking was confirmed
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
