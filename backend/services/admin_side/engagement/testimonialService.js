// Testimonial service.
// Handles admin moderation of customer testimonials including listing,
// status decisions, featuring and deletion.
import Testimonial from '../../../models/engagement/Testimonial.js';
import AppError from '../../../utils/AppError.js';

// Return every testimonial with the author name and email populated, newest first.
export const getTestimonials = async () => {
  return Testimonial.find().populate('user', 'name email').sort({ createdAt: -1 });
};

// Return the number of testimonials still waiting for moderation.
export const getPendingTestimonialsCount = async () => {
  return Testimonial.countDocuments({ status: 'pending' });
};

// Apply a moderation decision to a testimonial and return the saved document.
// Throws an AppError when the status is invalid or the testimonial is missing.
export const updateTestimonialStatus = async (id, { status, adminNotes }) => {
  if (!['approved', 'rejected', 'pending'].includes(status)) {
    throw new AppError('Invalid status', 400);
  }

  const testimonial = await Testimonial.findById(id);
  if (!testimonial) {
    throw new AppError('Testimonial not found', 404);
  }

  testimonial.status = status;
  if (adminNotes) {
    testimonial.adminNotes = adminNotes;
  }
  // A testimonial that leaves the approved state can no longer stay featured.
  if (status === 'rejected' || status === 'pending') {
    testimonial.isFeatured = false;
  }

  await testimonial.save();
  return testimonial;
};

// Flip the featured flag of a testimonial and return the saved document.
// Throws an AppError when the testimonial is missing or not approved.
export const toggleFeatureTestimonial = async (id) => {
  const testimonial = await Testimonial.findById(id);
  if (!testimonial) {
    throw new AppError('Testimonial not found', 404);
  }

  // Only approved testimonials are eligible to be featured.
  if (testimonial.status !== 'approved') {
    throw new AppError('Only approved testimonials can be featured.', 400);
  }

  testimonial.isFeatured = !testimonial.isFeatured;
  await testimonial.save();
  return testimonial;
};

// Delete a testimonial by id.
// Throws an AppError when the testimonial is missing.
export const deleteTestimonial = async (id) => {
  const testimonial = await Testimonial.findByIdAndDelete(id);
  if (!testimonial) {
    throw new AppError('Testimonial not found', 404);
  }
  return testimonial;
};
