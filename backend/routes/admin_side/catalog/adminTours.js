import express from "express";
import {
  getAdminTours,
  exportAdminTours,
  getAdminTourById,
  createTour,
  updateAdminTour,
  deleteAdminTour,
  getFeaturedTours,
  toggleFeaturedTour,
  updateFeaturedOrder,
} from "../../../controllers/admin_side/catalog/adminTourController.js";
import { protect, restrictTo } from '../../../middleware/auth.js';
import upload from '../../../config/uploadCloudinary.js';

const router = express.Router();

router.get('/featured', getFeaturedTours); 

router.use(protect); 
router.use(restrictTo('admin')); 

router.get("/", getAdminTours);

router.get("/export", exportAdminTours);
router.get("/:id", getAdminTourById);
router.post("/", upload.array('images', 10), createTour);
router.put("/:id", upload.array('images', 10), updateAdminTour);
router.patch("/:id", upload.array('images', 10), updateAdminTour);
router.patch('/:id/toggle-featured', toggleFeaturedTour); // New route
router.patch('/update-featured-order', updateFeaturedOrder); 
router.delete("/:id", deleteAdminTour);

export default router;
