// services/provider_side/engagement/testimonialService.js
import Testimonial from '../../../models/engagement/Testimonial.js';
import Booking from '../../../models/bookings/Booking.js';
import Package from '../../../models/catalog/Package.js';
import TourDeparture from '../../../models/catalog/TourDeparture.js';
import AppError from '../../../utils/AppError.js';

// Collect the booking ids that belong to a provider:
// Testimonial.booking -> Booking.departure -> TourDeparture.package -> Package.provider
const getProviderBookingIds = async (providerId) => {
  const pkgs = await Package.find({ provider: providerId }).select('_id');
  const deps = await TourDeparture.find({ package: { $in: pkgs } }).select('_id');
  const bookings = await Booking.find({ departure: { $in: deps } }).select('_id');
  return bookings.map(b => b._id);
};

// Get all testimonials belonging to the provider
export const getOwnTestimonials = async (providerId) => {
  const bookingIds = await getProviderBookingIds(providerId);
  return Testimonial.find({ booking: { $in: bookingIds } })
    .populate('user', 'name email')
    .sort({ createdAt: -1 });
};

// Update testimonial status (approve/reject)
export const updateOwnTestimonialStatus = async (id, providerId, { status, adminNotes } = {}) => {
  if (!['approved', 'rejected', 'pending'].includes(status)) {
    throw new AppError('Invalid status', 400);
  }

  const bookingIds = await getProviderBookingIds(providerId);
  const testimonial = await Testimonial.findOne({ _id: id, booking: { $in: bookingIds } });
  if (!testimonial) {
    throw new AppError('Testimonial not found', 404);
  }

  testimonial.status = status;
  if (adminNotes) {
    testimonial.adminNotes = adminNotes;
  }
  // If rejecting, ensure it's not featured
  if (status === 'rejected' || status === 'pending') {
    testimonial.isFeatured = false;
  }

  await testimonial.save();
  return testimonial;
};

// Toggle featured status
export const toggleOwnTestimonialFeature = async (id, providerId) => {
  const bookingIds = await getProviderBookingIds(providerId);
  const testimonial = await Testimonial.findOne({ _id: id, booking: { $in: bookingIds } });
  if (!testimonial) {
    throw new AppError('Testimonial not found', 404);
  }

  // Can only feature approved testimonials
  if (testimonial.status !== 'approved') {
    throw new AppError('Only approved testimonials can be featured.', 400);
  }

  testimonial.isFeatured = !testimonial.isFeatured;
  await testimonial.save();
  return testimonial;
};
