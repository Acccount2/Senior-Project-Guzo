import * as providerService from '../../../services/admin_side/providers/providerService.js';
import AppError from '../../../utils/AppError.js';

export const getMyPackagesWithBookings = async (req, res) => {
  try {
    const data = await providerService.getMyPackagesWithBookings(req.user);

    res.json({ success: true, data: data });

  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    console.error("Error fetching provider's packages with bookings:", error);
    res.status(500).json({ success: false, message: 'Failed to fetch data.', error: error.message });
  }
};
