// Stripe payment routes for the user side.
// They expose a health check, a checkout session lookup and an endpoint that
// creates a Stripe checkout session.

import express from 'express';
import { body, query } from 'express-validator';
import validate from '../../../utils/validate.js';
import {
  health,
  getSession,
  createCheckoutSession
} from '../../../controllers/user_side/payments/stripeController.js';

const router = express.Router();

// Simple health check so clients can confirm the provider is reachable.
router.get('/health', health);

// Look up a Stripe checkout session and its receipt link.
router.get(
  '/session',
  [query('session_id').isString().notEmpty()],
  validate,
  getSession
);

// Create a Stripe checkout session for a booking.
router.post(
  '/create-checkout-session',
  [body('totalAmountCents').isInt({ min: 1 })],
  validate,
  createCheckoutSession
);

export default router;
