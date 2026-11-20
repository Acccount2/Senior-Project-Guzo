// Provider side statistics controller. Exposes the single endpoint that
// returns aggregated statistics for the authenticated provider.

import * as statsService from '../../../services/provider_side/statistics/statsService.js';
import AppError from '../../../utils/AppError.js';

// Return aggregated statistics for the authenticated provider.
export const getProviderStats = async (req, res) => {
  try {
    const data = await statsService.getProviderStats(req.provider._id);

    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error fetching statistics', error: error.message });
  }
};
