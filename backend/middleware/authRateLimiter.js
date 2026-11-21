// Rate limiters scoped to the authentication endpoints. They sit on top of the
// global limiter and slow down credential stuffing and verification code guessing.

import rateLimit from 'express-rate-limit';

// Applies to credential and verification submissions.
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again later.' },
});

// Applies to flows that send an email, such as registration and password reset.
export const emailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});
