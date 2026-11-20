// services/provider_side/bookings/bookingService.js
import mongoose from 'mongoose';
import Booking from '../../../models/bookings/Booking.js';
import Package from '../../../models/catalog/Package.js';
import TourDeparture from '../../../models/catalog/TourDeparture.js';

// Resolve the booking ids that belong to the provider:
// Booking.departure -> TourDeparture.package -> Package.provider
const getProviderDepartureIds = async (providerId) => {
  const packages = await Package.find({ provider: providerId }).select('_id');
  const departures = await TourDeparture.find({ package: { $in: packages } }).select('_id');
  return departures.map((d) => d._id);
};

// Get all bookings for the provider's packages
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

// Per-package summary of bookings for the provider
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
