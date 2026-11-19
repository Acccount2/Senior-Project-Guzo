import express from 'express';
import { getMyPackagesWithBookings } from '../../../controllers/admin_side/providers/providerController.js';
import { protect, restrictTo } from '../../../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.use(restrictTo('admin'));

// GET /api/provider/my-packages
router.get('/my-packages', getMyPackagesWithBookings);

export default router;
