// Route module for the Guzo AI travel assistant.
// It exposes an authenticated chat endpoint and an interest based
// recommendation endpoint that is open to guests as well as members.

import express from 'express';
import { body } from 'express-validator';
import { authenticate, optionalAuthenticate } from '../../middleware/auth.js';
import { chat } from '../../controllers/user_side/ai/aiChatController.js';
import { recommend } from '../../controllers/user_side/ai/aiRecommendationController.js';

const router = express.Router();

// Chat endpoint that accepts a user message plus prior history and returns a reply.
router.post(
  '/chat',
  authenticate,
  [
    body('message').notEmpty().withMessage('Message is required.'),
    body('history').isArray().withMessage('History must be an array.'),
  ],
  chat
);

// Recommendation endpoint that accepts the traveller's interests and returns
// matching destinations, tours and packages. Open to guests as well as members.
router.post(
  '/recommendations',
  optionalAuthenticate,
  [
    body('interests').optional().isString().withMessage('Interests must be text.'),
    body('tags').optional().isArray().withMessage('Themes must be an array.'),
  ],
  recommend
);

export default router;
