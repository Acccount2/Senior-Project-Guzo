// Provider side dashboard service.
// Builds a small dashboard summary of counts for a single provider.
// Every count is filtered by the provider id so a provider only sees their own totals.

import Destination from '../../../models/catalog/Destination.js';
import Tour from '../../../models/catalog/Tour.js';
import Package from '../../../models/catalog/Package.js';
import Category from '../../../models/catalog/Category.js';
import Location from '../../../models/catalog/Location.js';
import TourDeparture from '../../../models/catalog/TourDeparture.js';
import Booking from '../../../models/bookings/Booking.js';

// Collect the main catalog counts for the provider, then count the bookings that
// flow through the provider owned packages. Returns an object holding the totals.
export const getDashboardStats = async (providerId) => {
  const [destinations, tours, packages, categories, locations, providerPackages] = await Promise.all([
    Destination.countDocuments({ provider: providerId }),
    Tour.countDocuments({ provider: providerId }),
    Package.countDocuments({ provider: providerId }),
    Category.countDocuments({ provider: providerId }),
    Location.countDocuments({ provider: providerId }),
    Package.find({ provider: providerId }).select('_id')
  ]);

  // Bookings relate to the provider through Package then TourDeparture then Booking.
  const departures = await TourDeparture.find({ package: { $in: providerPackages } }).select('_id');
  const bookings = await Booking.countDocuments({ departure: { $in: departures } });

  return {
    destinations,
    tours,
    packages,
    categories,
    locations,
    bookings
  };
};
