import Package from '../../../models/catalog/Package.js';
import TourProvider from '../../../models/catalog/TourProvider.js';
import AppError from '../../../utils/AppError.js';

// Fetch the packages (with their bookings) visible to the given user.
// Providers only see their own packages; admins see all packages.
export const getMyPackagesWithBookings = async (user) => {
  const matchCondition = {};

  // If the user is a provider, only show their packages.
  // If the user is an admin, the match condition remains empty to fetch all packages.
  if (user.role === 'provider') {
    // 1. Find the provider profile for the logged-in user
    const provider = await TourProvider.findOne({ user: user.id });

    if (!provider) {
      throw new AppError("User is not a registered tour provider.", 403);
    }
    matchCondition.provider = provider._id;
  }

  // 2. Use an aggregation pipeline to fetch packages and their corresponding bookings
  const packagesWithBookings = await Package.aggregate([
    // Step 1: Match packages for the provider
    { $match: matchCondition },

    // Step 2: Lookup bookings associated with the package's departures
    {
      $lookup: {
        from: "tourdepartures",
        localField: "_id",
        foreignField: "package",
        as: "departures",
      },
    },
    {
      $lookup: {
        from: "bookings",
        localField: "departures._id",
        foreignField: "departure",
        as: "bookings",
      },
    },

    // Step 3: Unwind bookings to process each one
    { $unwind: { path: "$bookings", preserveNullAndEmptyArrays: true } },

    // Step 4: Populate departure details for each booking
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

    // Step 5: Group back to the package level
    {
      $group: {
        _id: "$_id",
        name: { $first: "$name" },
        price: { $first: "$price" },
        duration: { $first: "$duration" },
        bookings: {
          $push: {
            // Only push valid booking objects, not empty placeholders
            $cond: [
              { $ne: ["$bookings._id", undefined] },
              {
                // Reshape the booking object
                _id: "$bookings._id",
                name: "$bookings.name",
                email: "$bookings.email",
                phone: "$bookings.phone",
                travelers: "$bookings.travelers",
                totalAmount: "$bookings.totalAmount",
                status: "$bookings.status",
                tx_ref: "$bookings.tx_ref",
                createdAt: "$bookings.createdAt",
                // Add the populated departure object
                departure: "$bookings.departureDetails",
              },
              "$REMOVE", // Exclude from the array if no booking._id
            ],
          },
        },
      },
    },
  ]);

  return packagesWithBookings;
};
