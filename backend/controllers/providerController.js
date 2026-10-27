import Package from '../models/Destinations/Package.js';
import TourProvider from '../models/Destinations/TourProvider.js';
import mongoose from 'mongoose';

export const getMyPackagesWithBookings = async (req, res) => {
  try {
    const matchCondition = {};

    // If the user is a provider, only show their packages.
    // If the user is an admin, the match condition remains empty to fetch all packages.
    if (req.user.role === 'provider') {
      // 1. Find the provider profile for the logged-in user
      const provider = await TourProvider.findOne({ user: req.user.id });

      if (!provider) {
        return res.status(403).json({ success: false, message: "User is not a registered tour provider." });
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

    res.json({ success: true, data: packagesWithBookings });

  } catch (error) {
    console.error("Error fetching provider's packages with bookings:", error);
    res.status(500).json({ success: false, message: 'Failed to fetch data.', error: error.message });
  }
};