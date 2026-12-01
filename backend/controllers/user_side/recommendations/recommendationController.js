// Recommendation controller for the user side.
// Exposes one handler that returns the ranked catalog matches for the signed-in
// traveller, used by the "Recommended for you" panel.

import AppError from '../../../utils/AppError.js';
import * as recommendationService from '../../../services/user_side/recommendations/recommendationService.js';

// Return the recommendations for the current user together with the interests they
// were based on, so the panel can label why the items were chosen.
export const getMyRecommendations = async (req, res) => {
  try {
    const { recommendations, basedOn } = await recommendationService.recommendForUser(req.user.id, {
      limit: 6,
    });

    res.json({ success: true, data: { recommendations, basedOn } });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Failed to load recommendations.' });
  }
};
