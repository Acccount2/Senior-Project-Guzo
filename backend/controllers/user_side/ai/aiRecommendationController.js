// AI recommendation controller for the user side. It accepts a traveller's
// interests (free text plus selected themes) and returns matched destinations,
// tours and packages chosen from the live catalog.

import { validationResult } from 'express-validator';
import * as aiRecommendationService from '../../../services/user_side/ai/aiRecommendationService.js';
import AppError from '../../../utils/AppError.js';

// Recommendation handler that turns the submitted interests into catalog picks.
export const recommend = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const interests = typeof req.body.interests === 'string' ? req.body.interests.trim() : '';
    const tags = Array.isArray(req.body.tags) ? req.body.tags.map(String) : [];

    if (!interests && tags.length === 0) {
      return res.status(400).json({ error: 'Please provide your interests.' });
    }

    const recommendations = await aiRecommendationService.generateRecommendations(interests, tags);

    res.json({ data: recommendations });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ error: error.message });
    }

    const payload = { error: 'Failed to generate recommendations.' };
    if (process.env.NODE_ENV !== 'production') {
      payload.details = {
        status: error?.status || error?.response?.status,
        data: error?.response?.data || error?.message || error
      };
    }
    res.status(500).json(payload);
  }
};
