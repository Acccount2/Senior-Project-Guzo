// Booking service for the traveler side of the application.
// It exposes helpers to read the bookings of a user or guest, to build a receipt,
// to look up a booking by its payment reference and to run the booking creation
// and the refund request flows.

import mongoose from 'mongoose';
import Booking from '../../../models/bookings/Booking.js';
import TourDeparture from '../../../models/catalog/TourDeparture.js';
import AppError from '../../../utils/AppError.js';

// Returns every booking that belongs to the signed in user.
// Guest bookings that share the same email address are included as well.
// Results are ordered with the newest booking first.
export const getUserBookings = async (userId, userEmail) => {
  const query = {
    $or: [
      { user: userId },
      { user: null, email: userEmail }
    ]
  };

  const bookings = await Booking.find(query)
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

// Returns the booking document used to render a receipt.
// Access is limited to the owner and only paid bookings can produce a receipt.
// Throws an AppError when the booking is missing or not paid.
export const getBookingReceipt = async (id, userId) => {
  const booking = await Booking.findOne({ _id: id, user: userId })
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
  if (booking.status !== 'paid') {
    throw new AppError('Receipt available only for paid bookings', 400);
  }

  return booking;
};

// Returns a booking located by its payment reference.
// When a user id is supplied the caller must own the booking unless it is a guest booking.
// Throws an AppError when the reference is missing, the booking is missing or access is denied.
export const getBookingByTxRef = async (tx_ref, userId) => {
  if (!tx_ref) {
    throw new AppError("tx_ref is required", 400);
  }

  const booking = await Booking.findOne({ tx_ref })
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

  // A signed in user may only read their own booking while guest bookings stay open
  if (userId && booking.user && booking.user.toString() !== userId) {
    throw new AppError("Unauthorized access to booking.", 403);
  }

  return booking;
};

// Creates a booking for a tour departure inside a database transaction.
// It validates the payload, reserves slots on the departure and stores the booking.
// A failure aborts the transaction so no partial data is written.
export const createBooking = async (bookingData, userId) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { departureId, travelers, ticketType, totalAmount, tx_ref, name, phone, email } = bookingData;

    if (!departureId || !travelers || !ticketType || !totalAmount || !tx_ref) {
      throw new AppError("Missing required booking fields.", 400);
    }

    const departure = await TourDeparture.findById(departureId).session(session);

    if (!departure) {
      throw new AppError("Tour departure not found.", 400);
    }

    if (departure.status !== 'available' || departure.slots_available < travelers) {
      throw new AppError("Not enough slots available for this departure.", 400);
    }

    // Reserve the requested seats and close the departure once the last seat is taken
    departure.slots_available -= travelers;
    if (departure.slots_available === 0) {
      departure.status = 'fully_booked';
    }
    await departure.save({ session });

    const newBooking = new Booking({
      user: userId,
      departure: departureId,
      travelers,
      ticketType,
      totalAmount,
      tx_ref,
      name,
      phone,
      email,
      status: "pending",
    });

    await newBooking.save({ session });

    await session.commitTransaction();
    return newBooking;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

// Requests a refund for a paid booking that is still inside the three day window.
// The booking is moved to the refund_requested status so an admin or the owning
// provider can later approve or reject it.
// Throws an AppError when the booking is missing, not paid or past the window.
export const requestBookingRefund = async (id, userId) => {
  const booking = await Booking.findOne({ _id: id, user: userId });
  if (!booking) {
    throw new AppError("Booking not found", 404);
  }
  if (booking.status !== 'paid') {
    throw new AppError('Only paid bookings can be refunded', 400);
  }
  const paidTimestamp = booking.paidAt ? new Date(booking.paidAt).getTime() : new Date(booking.createdAt).getTime();

  const threeDaysMs = 3 * 24 * 60 * 60 * 1000;
  const withinWindow = (Date.now() - paidTimestamp) <= threeDaysMs;
  if (!withinWindow) {
    throw new AppError('Refund window expired', 403);
  }

  // Mark the booking as awaiting an admin or provider decision
  booking.status = 'refund_requested';
  booking.refundRequestedAt = new Date();
  await booking.save();
};
