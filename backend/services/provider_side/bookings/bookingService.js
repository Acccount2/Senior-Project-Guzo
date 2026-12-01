// Provider side booking service.
// Resolves which bookings belong to the current provider and exposes read helpers.
// Every query is scoped by provider ownership, so a provider can only read their own data.
// The ownership chain is Booking to TourDeparture to Package to Provider.

import mongoose from 'mongoose';
import Booking from '../../../models/bookings/Booking.js';
import Package from '../../../models/catalog/Package.js';
import TourDeparture from '../../../models/catalog/TourDeparture.js';
import AppError from '../../../utils/AppError.js';
import { applyRefundDecision } from '../../shared/bookings/refundService.js';
import { releaseDepartureSeats } from '../../shared/bookings/seatService.js';

// Collect the departure ids owned by the provider.
// Package holds the provider link, so packages are fetched first and their departures next.
const getProviderDepartureIds = async (providerId) => {
  const packages = await Package.find({ provider: providerId }).select('_id');
  const departures = await TourDeparture.find({ package: { $in: packages } }).select('_id');
  return departures.map((d) => d._id);
};

// Return all bookings that belong to the packages owned by the provider.
// Results are sorted newest first and populated with tour and destination details.
export const getOwnBookings = async (providerId) => {
  const departureIds = await getProviderDepartureIds(providerId);

  const bookings = await Booking.find({ departure: { $in: departureIds } })
    .populate({
      path: 'departure',
      populate: {
        path: 'package',
        populate: {
          path: 'tour',
          select: 'title images destination',
          populate: { path: 'destination', select: 'name' }
        }
      }
    })
    .sort({ createdAt: -1 });

  return bookings;
};

// Aggregate a booking summary for each package owned by the provider.
// The pipeline joins departures then packages, filters by the provider id and
// groups totals including booking count, traveler count and paid revenue.
export const getOwnBookedPackages = async (providerId) => {
  const summary = await Booking.aggregate([
    {
      $lookup: {
        from: TourDeparture.collection.name,
        localField: 'departure',
        foreignField: '_id',
        as: 'departureDoc'
      }
    },
    { $unwind: '$departureDoc' },
    {
      $lookup: {
        from: Package.collection.name,
        localField: 'departureDoc.package',
        foreignField: '_id',
        as: 'packageDoc'
      }
    },
    { $unwind: '$packageDoc' },
    { $match: { 'packageDoc.provider': new mongoose.Types.ObjectId(providerId) } },
    {
      $group: {
        _id: '$packageDoc._id',
        name: { $first: '$packageDoc.name' },
        price: { $first: '$packageDoc.price' },
        totalBookings: { $sum: 1 },
        totalTravelers: { $sum: '$travelers' },
        paidBookings: { $sum: { $cond: [{ $eq: ['$status', 'paid'] }, 1, 0] } },
        totalRevenue: { $sum: { $cond: [{ $eq: ['$status', 'paid'] }, '$totalAmount', 0] } },
        lastBookingAt: { $max: '$createdAt' }
      }
    },
    { $sort: { totalBookings: -1 } }
  ]);

  return summary;
};

// Approve or reject the pending refund request on one of the provider's bookings.
// Ownership is enforced by only matching bookings whose departure belongs to the provider.
// Throws an AppError when the booking is not found or has no pending refund request.
export const decideOwnRefund = async (providerId, id, action) => {
  const departureIds = await getProviderDepartureIds(providerId);

  const booking = await Booking.findOne({ _id: id, departure: { $in: departureIds } });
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
