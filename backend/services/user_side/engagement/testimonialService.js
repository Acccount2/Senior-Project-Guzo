import Testimonial from '../../../models/engagement/Testimonial.js';
import User from '../../../models/users/UserModel.js';
import AppError from '../../../utils/AppError.js';

// Get featured testimonials (for public)
export const getFeaturedTestimonials = async () => {
  return Testimonial.find({ status: 'approved', isFeatured: true }).sort({ createdAt: -1 }).limit(5);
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
