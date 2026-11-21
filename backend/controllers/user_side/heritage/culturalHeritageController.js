// Cultural heritage controller for the user side. It exposes handlers that list
// published items and return a single published item through the service.

import * as culturalHeritageService from '../../../services/user_side/heritage/culturalHeritageService.js';
import AppError from '../../../utils/AppError.js';

// List cultural heritage items using the filters from the query string.
export const getCulturalHeritageList = async (req, res) => {
  try {
    const data = await culturalHeritageService.getCulturalHeritageList(req.query);

    res.json(data);
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    res.status(500).json({ message: error.message });
  }
};

// Return a single published cultural heritage item by id.
export const getCulturalHeritageById = async (req, res) => {
  try {
    const data = await culturalHeritageService.getPublishedCulturalHeritageById(req.params.id);

    res.json(data);
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    res.status(500).json({ message: error.message });
  }
};
