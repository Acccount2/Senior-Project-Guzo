// Provider side profile controller. Returns the TourProvider profile that the
// loadProvider middleware resolved and attached to the request object.

// Send back the provider profile carried on the request.
export const getProviderProfile = async (req, res) => {
  res.json({ success: true, data: req.provider });
};
