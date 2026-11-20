import TourProvider from '../models/catalog/TourProvider.js';

// Resolves the TourProvider profile linked to the authenticated user.
export const loadProvider = async (req, res, next) => {
  try {
    const provider = await TourProvider.findOne({ user: req.user.id });
    if (!provider) {
      return res.status(403).json({ success: false, message: 'No tour provider profile is linked to this account.' });
    }
    req.provider = provider;
    next();
  } catch (error) {
    next(error);
  }
};
