// AI chat controller for the user side. It exposes one handler that relays a
// chat message plus its history to the AI service.

import { validationResult } from 'express-validator';
import * as aiChatService from '../../../services/user_side/ai/aiChatService.js';
import AppError from '../../../utils/AppError.js';

// Chat handler that accepts a user message plus prior history and returns a reply.
export const chat = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { message, history } = req.body;
    const { reply, recommendations } = await aiChatService.generateChatReply(req.user.id, message, history);

    res.json({ reply, recommendations });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ error: error.message });
    }

    const payload = { error: 'Failed to get response from AI.' };
    if (process.env.NODE_ENV !== 'production') {
      payload.details = {
        status: error?.status || error?.response?.status,
        data: error?.response?.data || error?.message || error
      };
    }
    res.status(500).json(payload);
  }
};
