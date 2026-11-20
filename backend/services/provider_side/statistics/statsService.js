// services/provider_side/statistics/statsService.js
import Destination from '../../../models/catalog/Destination.js';
import Tour from '../../../models/catalog/Tour.js';
import Package from '../../../models/catalog/Package.js';
import Category from '../../../models/catalog/Category.js';
import Location from '../../../models/catalog/Location.js';
import TourDeparture from '../../../models/catalog/TourDeparture.js';
import Booking from '../../../models/bookings/Booking.js';
import Testimonial from '../../../models/engagement/Testimonial.js';

// Collect the booking ids that belong to a provider:
// Testimonial.booking -> Booking.departure -> TourDeparture.package -> Package.provider
const getProviderBookingIds = async (providerId) => {
  const pkgs = await Package.find({ provider: providerId }).select('_id');
  const deps = await TourDeparture.find({ package: { $in: pkgs } }).select('_id');
  const bookings = await Booking.find({ departure: { $in: deps } }).select('_id');
  return bookings.map(b => b._id);
};

// Get provider statistics
export const getProviderStats = async (providerId) => {
  const [destinations, tours, packages, categories, locations] = await Promise.all([
    Destination.countDocuments({ provider: providerId }),
    Tour.countDocuments({ provider: providerId }),
    Package.countDocuments({ provider: providerId }),
    Category.countDocuments({ provider: providerId }),
    Location.countDocuments({ provider: providerId })
  ]);

  const bookingIds = await getProviderBookingIds(providerId);
  const testimonialFilter = { booking: { $in: bookingIds } };

  const [total, pending, approved, rejected] = await Promise.all([
    Testimonial.countDocuments(testimonialFilter),
    Testimonial.countDocuments({ ...testimonialFilter, status: 'pending' }),
    Testimonial.countDocuments({ ...testimonialFilter, status: 'approved' }),
    Testimonial.countDocuments({ ...testimonialFilter, status: 'rejected' })
  ]);

  return {
    destinations,
    tours,
    packages,
    categories,
    locations,
    testimonials: { total, pending, approved, rejected }
  };
};
