// Testimonial service for the engagement area.
// It exposes the featured testimonials shown on public pages and stores new
// testimonial submissions in a pending state until they are moderated.

import Testimonial from '../../../models/engagement/Testimonial.js';
import User from '../../../models/users/UserModel.js';
import AppError from '../../../utils/AppError.js';

// Returns up to five featured and approved testimonials ordered newest first.
export const getFeaturedTestimonials = async () => {
  return Testimonial.find({ status: 'approved', isFeatured: true }).sort({ createdAt: -1 }).limit(5);
};

// Creates a testimonial for the signed in user and returns the stored document.
// The submission starts as pending and not featured until it is reviewed.
// Throws an AppError when the user cannot be found.
export const createTestimonial = async ({ body, userId, photos = [] }) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const { fullExperience, ...restOfBody } = body;

  // Split the comma separated highlights into a clean array and attach the uploaded photos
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
