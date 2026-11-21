// Chapa payment controller for the user side. It exposes a health check, a
// transaction verification handler and a handler that initializes a checkout.

import * as chapaService from '../../../services/user_side/payments/chapaService.js';
import AppError from '../../../utils/AppError.js';

// Simple health check so clients can confirm the provider is reachable.
export const health = (_req, res) => {
  res.json({ ok: true, provider: 'chapa' });
};

// Verify a Chapa transaction and update the related booking accordingly.
export const verifyTransaction = async (req, res) => {
  try {
    const data = await chapaService.verifyChapaTransaction(req.query.tx_ref);

    res.json(data);
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to verify transaction' });
  }
};

// Initialize a Chapa checkout and create a pending booking for it.
export const initializePayment = async (req, res) => {
  try {
    const baseServerUrl = `${req.protocol}://${req.get('host')}`;
    const data = await chapaService.initializeChapaPayment(req.body, { user: req.user, baseServerUrl });

    res.json(data);
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    res.status(500).json({ error: error.message || 'Failed to initialize Chapa payment.' });
  }
};
