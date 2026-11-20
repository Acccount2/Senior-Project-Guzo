// Provider reporting service.
// Builds the package and booking report shown to tour providers and admins.
import Package from '../../../models/catalog/Package.js';
import TourProvider from '../../../models/catalog/TourProvider.js';
import AppError from '../../../utils/AppError.js';

// Return the packages visible to the given user together with their bookings.
// Providers are limited to their own packages while admins receive every package.
export const getMyPackagesWithBookings = async (user) => {
  const matchCondition = {};

  // Providers must resolve their profile first while admins match every package.
  if (user.role === 'provider') {
    // Look up the provider profile linked to the logged in user.
    const provider = await TourProvider.findOne({ user: user.id });

    if (!provider) {
      throw new AppError("User is not a registered tour provider.", 403);
    }
    matchCondition.provider = provider._id;
  }

  // Aggregate packages together with the bookings that belong to their departures.
  const packagesWithBookings = await Package.aggregate([
    // Restrict the pipeline to the packages the user may see.
    { $match: matchCondition },

    // Join the departures that belong to each package.
    {
      $lookup: {
        from: "tourdepartures",
        localField: "_id",
        foreignField: "package",
        as: "departures",
      },
    },
    // Join the bookings that reference those departures.
    {
      $lookup: {
        from: "bookings",
        localField: "departures._id",
        foreignField: "departure",
        as: "bookings",
      },
    },

    // Flatten the bookings so each one can be processed on its own.
    { $unwind: { path: "$bookings", preserveNullAndEmptyArrays: true } },

    // Attach the departure details for each booking.
    {
      $lookup: {
        from: "tourdepartures",
        localField: "bookings.departure",
        foreignField: "_id",
        as: "bookings.departureDetails",
      },
    },
    {
      $unwind: {
        path: "$bookings.departureDetails",
        preserveNullAndEmptyArrays: true,
      },
    },

    // Group the rows back to one document per package.
    {
      $group: {
        _id: "$_id",
        name: { $first: "$name" },
        price: { $first: "$price" },
        duration: { $first: "$duration" },
        bookings: {
          $push: {
            // Keep real bookings only and drop the empty placeholders.
            $cond: [
              { $ne: ["$bookings._id", undefined] },
              {
                // Reshape the booking into the public report shape.
                _id: "$bookings._id",
                name: "$bookings.name",
                email: "$bookings.email",
                phone: "$bookings.phone",
                travelers: "$bookings.travelers",
                totalAmount: "$bookings.totalAmount",
                status: "$bookings.status",
                tx_ref: "$bookings.tx_ref",
                createdAt: "$bookings.createdAt",
                // Include the populated departure details.
                departure: "$bookings.departureDetails",
              },
              "$REMOVE",
            ],
          },
        },
      },
    },
  ]);

  return packagesWithBookings;
};
