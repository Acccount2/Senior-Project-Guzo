import Testimonial from '../../../models/engagement/Testimonial.js';
import AppError from '../../../utils/AppError.js';

// Get all testimonials (for admin)
export const getTestimonials = async () => {
  return Testimonial.find().populate('user', 'name email').sort({ createdAt: -1 });
};

// Get count of pending testimonials
export const getPendingTestimonialsCount = async () => {
  return Testimonial.countDocuments({ status: 'pending' });
};

// Update testimonial status (approve/reject)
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
  // If rejecting, ensure it's not featured
  if (status === 'rejected' || status === 'pending') {
    testimonial.isFeatured = false;
  }

  await testimonial.save();
  return testimonial;
};

// Toggle featured status
export const toggleFeatureTestimonial = async (id) => {
  const testimonial = await Testimonial.findById(id);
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

// Delete a testimonial
export const deleteTestimonial = async (id) => {
  const testimonial = await Testimonial.findByIdAndDelete(id);
  if (!testimonial) {
    throw new AppError('Testimonial not found', 404);
  }
  return testimonial;
};
