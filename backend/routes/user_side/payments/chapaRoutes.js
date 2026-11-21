// Chapa payment routes for the user side.
// They expose a health check, a transaction verification endpoint and an
// endpoint that initializes a Chapa checkout.

import express from 'express';
import { body } from 'express-validator';
import validate from '../../../utils/validate.js';
import { optionalAuthenticate } from '../../../middleware/auth.js';
import {
  health,
  verifyTransaction,
  initializePayment
} from '../../../controllers/user_side/payments/chapaController.js';

const router = express.Router();

// Simple health check so clients can confirm the provider is reachable.
router.get('/health', health);

// Verify a Chapa transaction and update the related booking accordingly.
router.get('/verify', verifyTransaction);

// Initialize a Chapa checkout and create a pending booking for it.
router.post(
  '/initialize',
  optionalAuthenticate,
  [
    body('departureId').isMongoId(), // Must be a valid Mongo id
    body('ticketType').isIn(['Adult', 'Student', 'Child']),
    body('travelers').isInt({ min: 1 }),
    body('totalAmountCents').isInt({ min: 1 }),
  ],
  validate,
  initializePayment
);

export default router;
