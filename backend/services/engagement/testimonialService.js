import Testimonial from '../../models/engagement/Testimonial.js';
import User from '../../models/users/UserModel.js';
import AppError from '../../utils/AppError.js';

// Get all testimonials (for admin)
export const getTestimonials = async () => {
  return Testimonial.find().populate('user', 'name email').sort({ createdAt: -1 });
};

// Get featured testimonials (for public)
export const getFeaturedTestimonials = async () => {
  return Testimonial.find({ status: 'approved', isFeatured: true }).sort({ createdAt: -1 }).limit(5);
};

// Get count of pending testimonials
export const getPendingTestimonialsCount = async () => {
  return Testimonial.countDocuments({ status: 'pending' });
};

// Create a new testimonial
export const createTestimonial = async ({ body, userId, photos = [] }) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const { fullExperience, ...restOfBody } = body;

  const testimonialData = {
    ...restOfBody,
    user: userId,
    fullExperience: {
      ...fullExperience,
      highlights: fullExperience.highlights ? fullExperience.highlights.split(',').map(h => h.trim()) : [],
      photos,
    },
    name: `${user.firstName} ${user.lastName}`,
    avatar: user.photo,
    status: 'pending',
    isFeatured: false,
  };

  const testimonial = new Testimonial(testimonialData);
  await testimonial.save();

  return testimonial;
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
