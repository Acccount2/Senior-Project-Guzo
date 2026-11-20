// controllers/provider_side/profileController.js
// Returns the TourProvider profile resolved by the loadProvider middleware.
export const getProviderProfile = async (req, res) => {
  res.json({ success: true, data: req.provider });
};
