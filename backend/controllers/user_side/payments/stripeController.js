// Stripe payment controller for the user side. It exposes a health check, a
// checkout session lookup handler and a handler that creates a session.

import * as stripeService from '../../../services/user_side/payments/stripeService.js';
import AppError from '../../../utils/AppError.js';

// Simple health check so clients can confirm the provider is reachable.
export const health = (_req, res) => {
  res.json({ ok: true, provider: 'stripe' });
};

// Look up a Stripe checkout session and its receipt link.
export const getSession = async (req, res) => {
  try {
    const data = await stripeService.getCheckoutSession(req.query.session_id);

    res.json(data);
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to fetch session' });
  }
};

// Create a Stripe checkout session for a booking.
export const createCheckoutSession = async (req, res) => {
  try {
    const data = await stripeService.createCheckoutSession(req.body, req.headers.origin);

    res.json(data);
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to create checkout session.' });
  }
};
