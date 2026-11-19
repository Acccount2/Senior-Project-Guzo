import mongoose from 'mongoose';
import Booking from '../../../models/bookings/Booking.js';
import TourDeparture from '../../../models/catalog/TourDeparture.js';
import AppError from '../../../utils/AppError.js';

// Get current user's bookings
export const getUserBookings = async (userId, userEmail) => {
  const query = {
    $or: [
      { user: userId },
      { user: null, email: userEmail } // Match guest bookings by email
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

// Get receipt URL for a booking (paid only)
export const getBookingReceipt = async (id, userId) => {
  const booking = await Booking.findOne({ _id: id, user: userId })
    .populate({
      path: 'departure',
      populate: {
        path: 'package',
        populate: [
          { path: 'tour', select: 'title images destination provider' }, // Use title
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

// Get a single booking by tx_ref for current user (or any if not authenticated)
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
          { path: 'tour', select: 'title images destination provider' }, // Use title
        ]
      }
    });

  if (!booking) {
    throw new AppError("Booking not found", 404);
  }

  // If user is authenticated, ensure they own the booking or it's a guest booking
  if (userId && booking.user && booking.user.toString() !== userId) {
    throw new AppError("Unauthorized access to booking.", 403);
  }

  return booking;
};

// Create a new booking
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

    // Decrement available slots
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
      status: "pending", // Initial status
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

// Request refund (within 3 days)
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

  // Mark as refunded (deducts from revenue since analytics only sums 'paid')
  booking.status = 'refunded';
  booking.refundRequestedAt = new Date();
  await booking.save();
};
