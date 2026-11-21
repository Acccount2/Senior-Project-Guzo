// Route module for the Guzo AI travel assistant.
// It exposes one authenticated endpoint that relays chat messages to Gemini.

import express from 'express';
import { body } from 'express-validator';
import { authenticate } from '../../middleware/auth.js';
import { chat } from '../../controllers/user_side/ai/aiChatController.js';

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

export default router;
